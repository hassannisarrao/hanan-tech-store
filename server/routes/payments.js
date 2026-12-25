import { Router } from 'express';
import Order from '../models/Order.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError, validate } from '../utils/http.js';
import { moyasarChargeSchema, moyasarVerifySchema } from '../schemas.js';
import { orderLimiter } from '../middleware/limiters.js';

const router = Router();
const MOYASAR_API = 'https://api.moyasar.com/v1/payments';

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

router.get('/config', (request, response) => {
  const hasSecret = Boolean(process.env.MOYASAR_SECRET_KEY);
  const hasPublishable = Boolean(process.env.MOYASAR_PUBLISHABLE_KEY);
  response.json({
    moyasarEnabled: hasSecret || hasPublishable
  });
});

router.post(
  '/moyasar/charge',
  orderLimiter,
  asyncHandler(async (request, response) => {
    const { orderNumber, card } = validate(moyasarChargeSchema, request.body);
    const apiKey = process.env.MOYASAR_SECRET_KEY || process.env.MOYASAR_PUBLISHABLE_KEY;

    if (!apiKey) {
      throw new ApiError(
        503,
        'Moyasar is not configured yet. Add MOYASAR_SECRET_KEY to .env to enable live card payments.'
      );
    }

    const order = await Order.findOne({ orderNumber });
    if (!order) throw new ApiError(404, 'Order not found');
    if (order.paymentStatus === 'paid') {
      return response.json({ status: 'paid', order });
    }

    const amountHalalas = Math.round(Number(order.total) * 100);
    if (amountHalalas < 100) {
      throw new ApiError(400, 'Minimum card payment amount is SAR 1');
    }

    const callbackUrl = `${getClientOrigin(request)}/order/${encodeURIComponent(order.orderNumber)}`;

    const moyasarRes = await fetch(MOYASAR_API, {
      method: 'POST',
      headers: {
        Authorization: getMoyasarAuthHeader(apiKey),
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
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
          cvc: card.cvc
        }
      })
    });

    const payment = await moyasarRes.json().catch(() => ({}));

    if (!moyasarRes.ok) {
      const errMsg =
        payment?.message ||
        payment?.errors?.[Object.keys(payment?.errors || {})[0]]?.[0] ||
        'Card payment could not be processed';
      order.paymentStatus = 'failed';
      order.paymentGateway = 'moyasar';
      await order.save();
      throw new ApiError(402, errMsg);
    }

    order.paymentId = payment.id || null;
    order.paymentGateway = 'moyasar';

    if (payment.status === 'paid') {
      order.paymentStatus = 'paid';
      if (order.status === 'pending') order.status = 'confirmed';
      await order.save();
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

    order.paymentStatus = 'failed';
    await order.save();
    throw new ApiError(402, payment.source?.message || 'Card payment was declined');
  })
);

router.post(
  '/moyasar/verify',
  orderLimiter,
  asyncHandler(async (request, response) => {
    const { orderNumber, paymentId } = validate(moyasarVerifySchema, request.body);
    const secretKey = process.env.MOYASAR_SECRET_KEY;
    if (!secretKey) {
      throw new ApiError(503, 'MOYASAR_SECRET_KEY is required on the server to verify payments');
    }

    const order = await Order.findOne({ orderNumber });
    if (!order) throw new ApiError(404, 'Order not found');
    if (order.paymentStatus === 'paid') {
      return response.json({ status: 'paid', order });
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

    const expectedHalalas = Math.round(Number(order.total) * 100);
    if (
      payment.status === 'paid' &&
      payment.currency === 'SAR' &&
      Number(payment.amount) === expectedHalalas
    ) {
      order.paymentStatus = 'paid';
      order.paymentId = payment.id;
      order.paymentGateway = 'moyasar';
      if (order.status === 'pending') order.status = 'confirmed';
      await order.save();
      return response.json({ status: 'paid', order });
    }

    order.paymentStatus = payment.status === 'failed' ? 'failed' : 'pending';
    order.paymentId = payment.id || order.paymentId;
    await order.save();

    return response.json({
      status: payment.status || 'failed',
      message: payment.source?.message || 'Payment not completed',
      order
    });
  })
);

export default router;
