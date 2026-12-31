import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import * as Icons from 'lucide-react';
import { PAYMENT_METHODS } from '../../shared/catalog.js';
import { useCart } from '../context/CartContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { ordersApi, paymentsApi } from '../lib/api.js';
import CartLineItem from '../components/CartLineItem.jsx';
import CartSummary from '../components/CartSummary.jsx';
import { EmptyState } from '../components/Loader.jsx';
import Reveal from '../components/Reveal.jsx';

const initialForm = {
  name: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  notes: '',
  paymentMethod: 'card'
};

const initialCard = {
  name: '',
  number: '',
  expiry: '',
  cvc: ''
};

function formatCardNumber(value) {
  const digits = value.replace(/\D/g, '').slice(0, 19);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

function formatExpiry(value) {
  const digits = value.replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export default function Checkout() {
  const navigate = useNavigate();
  const toast = useToast();
  const { items, coupon, clearCart } = useCart();
  const [form, setForm] = useState(initialForm);
  const [card, setCard] = useState(initialCard);
  const [pendingOrderNumber, setPendingOrderNumber] = useState(null);
  const [cardError, setCardError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [moyasarEnabled, setMoyasarEnabled] = useState(true);
  const idempotencyKeyRef = useRef('');

  useEffect(() => {
    let cancelled = false;
    paymentsApi
      .config()
      .then((config) => {
        if (!cancelled) setMoyasarEnabled(Boolean(config.moyasarEnabled));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!moyasarEnabled && form.paymentMethod === 'card') {
      setForm((current) => ({ ...current, paymentMethod: 'cash-on-delivery' }));
    }
  }, [moyasarEnabled, form.paymentMethod]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function handleCardChange(event) {
    const { name, value } = event.target;
    setCardError('');
    if (name === 'number') {
      setCard((current) => ({ ...current, number: formatCardNumber(value) }));
    } else if (name === 'expiry') {
      setCard((current) => ({ ...current, expiry: formatExpiry(value) }));
    } else if (name === 'cvc') {
      setCard((current) => ({ ...current, cvc: value.replace(/\D/g, '').slice(0, 4) }));
    } else {
      setCard((current) => ({ ...current, [name]: value }));
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (items.length === 0) return;
    setCardError('');

    let parsedMonth = '';
    let parsedYear = '';
    if (form.paymentMethod === 'card') {
      const [mm = '', yy = ''] = card.expiry.split('/');
      const cleanNumber = card.number.replace(/\s+/g, '');
      if (cleanNumber.length < 13 || !mm || yy.length < 2 || card.cvc.length < 3 || !card.name.trim()) {
        setCardError('Please enter valid cardholder name, card number, MM/YY expiry, and CVC.');
        return;
      }
      parsedMonth = mm;
      parsedYear = yy;
    }

    setSubmitting(true);
    try {
      let orderNumber = pendingOrderNumber;
      if (!orderNumber) {
        const response = await ordersApi.create({
          customer: {
            name: form.name,
            email: form.email,
            phone: form.phone,
            address: form.address,
            city: form.city,
            notes: form.notes
          },
          items: items.map((item) => ({
            productId: item._id,
            variantName: item.variantName || null,
            quantity: item.quantity
          })),
          coupon: coupon?.code || null,
          paymentMethod: form.paymentMethod
        });
        orderNumber = response.order.orderNumber;
        setPendingOrderNumber(orderNumber);
        idempotencyKeyRef.current = crypto.randomUUID();
      }

      if (form.paymentMethod === 'card') {
        const paymentResult = await paymentsApi.chargeMoyasar({
          orderNumber,
          idempotencyKey: idempotencyKeyRef.current,
          card: {
            name: card.name.trim(),
            number: card.number,
            month: parsedMonth,
            year: parsedYear,
            cvc: card.cvc
          }
        });

        if (paymentResult.status === 'initiated' && paymentResult.transactionUrl) {
          idempotencyKeyRef.current = '';
          clearCart();
          window.location.href = paymentResult.transactionUrl;
          return;
        }

        if (paymentResult.status !== 'paid') {
          setCardError('Card payment was not completed. Please try again or use another method.');
          return;
        }
      }

      idempotencyKeyRef.current = '';
      clearCart();
      toast.success('Order placed successfully');
      navigate(`/order/${orderNumber}`);
    } catch (error) {
      if (form.paymentMethod === 'card') {
        setCardError(error.message);
      }
      toast.error(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="section container">
        <EmptyState
          icon={Icons.ShoppingBag}
          title="Nothing to check out yet"
          description="Add a few products to your cart before placing an order."
          action={<Link to="/shop" className="btn btn-primary">Browse products</Link>}
        />
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <section className="page-hero compact-hero">
        <div className="container">
          <Reveal>
            <span className="eyebrow"><Icons.LockKeyhole size={14} /> Secure checkout</span>
            <h1>Almost yours.</h1>
            <p>Fast, simple and verified on the server before anything is confirmed.</p>
          </Reveal>
        </div>
        <div className="page-hero-orb" aria-hidden="true" />
      </section>

      <section className="section checkout-section">
        <div className="container checkout-grid">
          <Reveal>
            <motion.form className="checkout-form" onSubmit={handleSubmit} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
              <div className="form-section-head"><span>01</span><div><h2>Delivery details</h2><p>Where should we send your order?</p></div></div>
              <div className="form-grid two">
                <label><span>Full name *</span><input name="name" value={form.name} onChange={handleChange} required minLength="2" placeholder="Your name" /></label>
                <label><span>Email address *</span><input type="email" name="email" value={form.email} onChange={handleChange} required placeholder="you@example.com" /></label>
                <label><span>Phone number *</span><input type="tel" name="phone" value={form.phone} onChange={handleChange} required minLength="7" placeholder="+966 5x xxx xxxx" /></label>
                <label><span>City *</span><input name="city" value={form.city} onChange={handleChange} required placeholder="Riyadh" /></label>
                <label className="full"><span>Full address *</span><input name="address" value={form.address} onChange={handleChange} required minLength="5" placeholder="Street, building, district" /></label>
                <label className="full"><span>Order notes</span><textarea name="notes" value={form.notes} onChange={handleChange} rows="3" placeholder="Any delivery instructions?" /></label>
              </div>

              <div className="form-section-head"><span>02</span><div><h2>Payment method</h2><p>Choose how you would like to settle the order.</p></div></div>
              <div className="payment-methods">
                {PAYMENT_METHODS.map((method) => {
                  const Icon = Icons[method.icon] || Icons.CreditCard;
                  const cardDisabled = method.value === 'card' && !moyasarEnabled;
                  const hint = cardDisabled
                    ? 'Card payments are temporarily unavailable'
                    : method.value === 'card'
                    ? 'Instant SAR checkout via Moyasar'
                    : method.value === 'cash-on-delivery'
                    ? 'Pay when your order arrives'
                    : 'Transfer details shared after confirmation';
                  return (
                    <label
                      key={method.value}
                      className={`payment-card ${form.paymentMethod === method.value ? 'active' : ''}`}
                      style={cardDisabled ? { opacity: 0.5, cursor: 'not-allowed' } : undefined}
                    >
                      <input type="radio" name="paymentMethod" value={method.value} checked={form.paymentMethod === method.value} onChange={handleChange} disabled={cardDisabled} />
                      <span className="payment-icon"><Icon size={20} /></span>
                      <span><strong>{method.label}</strong><small>{hint}</small></span>
                      <i />
                    </label>
                  );
                })}
              </div>

              {form.paymentMethod === 'card' && (
                <div className="form-grid two" style={{ marginTop: 18, padding: 18, border: '1px solid var(--line-strong)', borderRadius: 'var(--radius)', background: 'rgba(255,255,255,0.02)' }}>
                  <label className="full">
                    <span>Cardholder name *</span>
                    <input name="name" value={card.name} onChange={handleCardChange} required placeholder="Name on card" autoComplete="cc-name" />
                  </label>
                  <label className="full">
                    <span>Card number (Mada / Visa / Mastercard) *</span>
                    <input name="number" value={card.number} onChange={handleCardChange} required placeholder="4111 1111 1111 1111" inputMode="numeric" autoComplete="cc-number" />
                  </label>
                  <label>
                    <span>Expiry (MM/YY) *</span>
                    <input name="expiry" value={card.expiry} onChange={handleCardChange} required placeholder="08/28" inputMode="numeric" autoComplete="cc-exp" />
                  </label>
                  <label>
                    <span>CVC *</span>
                    <input name="cvc" type="password" value={card.cvc} onChange={handleCardChange} required placeholder="123" inputMode="numeric" autoComplete="cc-csc" />
                  </label>
                  {cardError && (
                    <p className="form-message error full" style={{ marginTop: 4 }}>
                      <Icons.AlertCircle size={15} /> {cardError}
                    </p>
                  )}
                </div>
              )}

              <p className="checkout-disclaimer"><Icons.ShieldCheck size={15} /> Card payments are processed securely in SAR via Moyasar. Card details are never stored on Hanan servers.</p>

              <button type="submit" className="btn btn-primary btn-large btn-block" disabled={submitting}>
                {submitting ? <><Icons.Loader2 className="spin" size={18} /> Placing order...</> : <>Place order <Icons.ArrowRight size={18} /></>}
              </button>
            </motion.form>
          </Reveal>

          <Reveal delay={0.08}>
            <aside className="checkout-summary">
              <div className="checkout-items-card">
                <h3>Your items</h3>
                {items.map((item) => <CartLineItem key={item.cartKey || item._id} item={item} compact />)}
              </div>
              <CartSummary showCheckout={false} />
            </aside>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
