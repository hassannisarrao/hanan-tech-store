import { Router } from 'express';
import crypto from 'node:crypto';
import Order from '../models/Order.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError, validate } from '../utils/http.js';
import { moyasarChargeSchema, moyasarVerifySchema } from '../schemas.js';
import { orderLimiter } from '../middleware/limiters.js';

const router = Router();
const MOYASAR_API = 'https://api.moyasar.com/v1/payments';

// Keeps webhook event ids so a retried delivery is only applied once.
const processedEvents = new Set();
const MAX_PROCESSED_EVENTS = 1000;

function getMoyasarAuthHeader(key) {
  return `Basic ${Buffer.from(`${key}:`).toString('base64')}`;
}

function getClientOrigin(request) {
  if (process.env.CLIENT_URL) return process.env.CLIENT_URL.replace(/\/+$/, '');
  const origin = request.headers.origin;
  if (origin) return origin.replace(/\/+$/, '');
  const host = request.get('host');
  return `${request.protocol}://${host}`;
}

// The "2D gateway" is a card payment with 3D Secure disabled (MOTO).
function usesTwoD() {
  return String(process.env.MOYASAR_3DS || 'true').trim().toLowerCase() === 'false';
}

function constantTimeEquals(left, right) {
  const a = Buffer.from(String(left ?? ''));
  const b = Buffer.from(String(right ?? ''));
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function expectedAmountHalalas(order) {
  return Math.round(Number(order.total) * 100);
}

async function markOrderPaid(order, payment) {
  order.paymentStatus = 'paid';
  order.paymentId = payment.id || order.paymentId;
  order.paymentGateway = 'moyasar';
  if (order.status === 'pending') order.status = 'confirmed';
  await order.save();
  return order;
}

async function markOrderFailed(order, payment) {
  order.paymentStatus = 'failed';
  order.paymentId = payment.id || order.paymentId;
  order.paymentGateway = 'moyasar';
  await order.save();
  return order;
}

router.get('/config', (request, response) => {
  const hasPublishable = Boolean(process.env.MOYASAR_PUBLISHABLE_KEY);
  const hasSecret = Boolean(process.env.MOYASAR_SECRET_KEY);
  response.json({
    // Card checkout needs the publishable key only.
    moyasarEnabled: hasPublishable,
    // Server-side verification needs the IP-restricted secret key.
    verificationEnabled: hasSecret,
    twoDEnabled: usesTwoD(),
    webhookEnabled: Boolean(process.env.MOYASAR_WEBHOOK_SECRET)
  });
});

router.post(
  '/moyasar/charge',
  orderLimiter,
  asyncHandler(async (request, response) => {
    const { orderNumber, idempotencyKey, card } = validate(moyasarChargeSchema, request.body);
    const apiKey = process.env.MOYASAR_PUBLISHABLE_KEY;

    if (!apiKey) {
      throw new ApiError(
        503,
        'Moyasar is not configured yet. Add MOYASAR_PUBLISHABLE_KEY to .env to enable card payments.'
      );
    }

    const order = await Order.findOne({ orderNumber });
    if (!order) throw new ApiError(404, 'Order not found');
    if (order.paymentStatus === 'paid') {
      return response.json({ status: 'paid', order });
    }

    const amountHalalas = expectedAmountHalalas(order);
    if (amountHalalas < 100) {
      throw new ApiError(400, 'Minimum card payment amount is SAR 1');
    }

    // A merchant-generated UUID makes the charge idempotent: retrying with the same
    // key returns the same Moyasar payment instead of creating a duplicate.
    const givenId = idempotencyKey || crypto.randomUUID();
    const callbackUrl = `${getClientOrigin(request)}/order/${encodeURIComponent(order.orderNumber)}`;

    const moyasarRes = await fetch(MOYASAR_API, {
      method: 'POST',
      headers: {
        Authorization: getMoyasarAuthHeader(apiKey),
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        given_id: givenId,
        amount: amountHalalas,
        currency: 'SAR',
        description: `Hanan Order ${order.orderNumber}`,
        callback_url: callbackUrl,
        metadata: {
          orderNumber: order.orderNumber,
          customerEmail: order.customer.email
        },
        source: {
          type: 'creditcard',
          name: card.name,
          number: card.number,
          month: card.month,
          year: card.year,
          cvc: card.cvc,
          '3ds': !usesTwoD()
        }
      })
    });

    const payment = await moyasarRes.json().catch(() => ({}));

    if (!moyasarRes.ok) {
      const errMsg =
        payment?.message ||
        payment?.errors?.[Object.keys(payment?.errors || {})[0]]?.[0] ||
        'Card payment could not be processed';
      await markOrderFailed(order, payment);
      throw new ApiError(402, errMsg);
    }

    order.paymentId = payment.id || givenId;
    order.paymentGateway = 'moyasar';

    if (payment.status === 'paid') {
      await markOrderPaid(order, payment);
      return response.json({ status: 'paid', order });
    }

    if (payment.status === 'initiated' && payment.source?.transaction_url) {
      order.paymentStatus = 'pending';
      await order.save();
      return response.json({
        status: 'initiated',
        transactionUrl: payment.source.transaction_url,
        paymentId: payment.id,
        order
      });
    }

    if (payment.status === 'authorized') {
      // Only possible with manual: true (not used by this store yet).
      order.paymentStatus = 'pending';
      await order.save();
      return response.json({ status: 'authorized', paymentId: payment.id, order });
    }

    await markOrderFailed(order, payment);
    throw new ApiError(402, payment.source?.message || 'Card payment was declined');
  })
);

router.post(
  '/moyasar/verify',
  orderLimiter,
  asyncHandler(async (request, response) => {
    const { orderNumber, paymentId } = validate(moyasarVerifySchema, request.body);
    const order = await Order.findOne({ orderNumber });
    if (!order) throw new ApiError(404, 'Order not found');
    if (order.paymentStatus === 'paid') {
      return response.json({ status: 'paid', order });
    }

    const secretKey = process.env.MOYASAR_SECRET_KEY;
    if (!secretKey) {
      // No secret key (webhook-only setup): the webhook is the source of truth.
      // Report whatever status it has recorded so far.
      return response.json({
        status: order.paymentStatus === 'failed' ? 'failed' : 'pending',
        message: 'Payment is being confirmed. Refresh in a moment.',
        order
      });
    }

    const alreadyUsed = await Order.findOne({
      paymentId,
      _id: { $ne: order._id }
    }).lean();
    if (alreadyUsed) {
      throw new ApiError(409, 'This payment reference has already been used for another order');
    }

    const moyasarRes = await fetch(`${MOYASAR_API}/${encodeURIComponent(paymentId)}`, {
      headers: {
        Authorization: getMoyasarAuthHeader(secretKey),
        Accept: 'application/json'
      }
    });

    const payment = await moyasarRes.json().catch(() => ({}));
    if (!moyasarRes.ok) {
      throw new ApiError(400, payment?.message || 'Unable to verify payment with Moyasar');
    }

    const metadataOrderNumber = payment.metadata?.orderNumber;
    if (metadataOrderNumber && metadataOrderNumber !== order.orderNumber) {
      throw new ApiError(400, 'Payment does not match this order');
    }

    if (
      payment.status === 'paid' &&
      payment.currency === 'SAR' &&
      Number(payment.amount) === expectedAmountHalalas(order)
    ) {
      await markOrderPaid(order, payment);
      return response.json({ status: 'paid', order });
    }

    if (payment.status === 'failed') {
      await markOrderFailed(order, payment);
      return response.json({
        status: 'failed',
        message: payment.source?.message || 'Payment failed',
        order
      });
    }

    order.paymentStatus = 'pending';
    order.paymentId = payment.id || order.paymentId;
    await order.save();

    return response.json({
      status: payment.status || 'pending',
      message: payment.source?.message || 'Payment not completed',
      order
    });
  })
);

// Moyasar posts payment_paid / payment_failed here. Secured by the shared secret
// token, so it works from any host (no Allowed IPs needed).
router.post(
  '/moyasar/webhook',
  asyncHandler(async (request, response) => {
    const webhookSecret = process.env.MOYASAR_WEBHOOK_SECRET;
    if (!webhookSecret) {
      throw new ApiError(503, 'Moyasar webhook secret is not configured');
    }

    const event = request.body || {};
    if (!constantTimeEquals(event.secret_token, webhookSecret)) {
      throw new ApiError(401, 'Invalid webhook secret token');
    }

    if (event.type === 'webhook_verification') {
      // The dashboard needs this 6-digit code to verify the endpoint.
      console.log('[moyasar] webhook verification code:', event.data?.verification_code);
      return response.json({ ok: true, action: 'verification_code_logged' });
    }

    if (event.id) {
      if (processedEvents.has(event.id)) {
        return response.json({ ok: true, action: 'duplicate_ignored' });
      }
      if (processedEvents.size >= MAX_PROCESSED_EVENTS) processedEvents.clear();
      processedEvents.add(event.id);
    }

    const payment = event.data || {};
    const orderNumber = payment.metadata?.orderNumber;
    if (!orderNumber) {
      return response.json({ ok: true, action: 'ignored_no_order' });
    }

    const order = await Order.findOne({ orderNumber });
    if (!order) {
      return response.json({ ok: true, action: 'ignored_unknown_order' });
    }

    if (event.type === 'payment_paid' || payment.status === 'paid') {
      if (
        payment.currency === 'SAR' &&
        Number(payment.amount) === expectedAmountHalalas(order)
      ) {
        await markOrderPaid(order, payment);
        return response.json({ ok: true, action: 'marked_paid' });
      }
      throw new ApiError(400, 'Webhook payment does not match the order amount or currency');
    }

    if (event.type === 'payment_failed' || payment.status === 'failed') {
      await markOrderFailed(order, payment);
      return response.json({ ok: true, action: 'marked_failed' });
    }

    return response.json({ ok: true, action: `ignored_${event.type || 'event'}` });
  })
);

export default router;
