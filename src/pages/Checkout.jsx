import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import * as Icons from 'lucide-react';
import { PAYMENT_METHODS } from '../../shared/catalog.js';
import { useCart } from '../context/CartContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { ordersApi } from '../lib/api.js';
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
  paymentMethod: 'cash-on-delivery'
};

export default function Checkout() {
  const navigate = useNavigate();
  const toast = useToast();
  const { items, coupon, clearCart } = useCart();
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (items.length === 0) return;
    setSubmitting(true);
    try {
      const response = await ordersApi.create({
        customer: {
          name: form.name,
          email: form.email,
          phone: form.phone,
          address: form.address,
          city: form.city,
          notes: form.notes
        },
        items: items.map((item) => ({ productId: item._id, quantity: item.quantity })),
        coupon: coupon?.code || null,
        paymentMethod: form.paymentMethod
      });
      clearCart();
      toast.success('Order placed successfully');
      navigate(`/order/${response.order.orderNumber}`);
    } catch (error) {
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
                  return (
                    <label key={method.value} className={`payment-card ${form.paymentMethod === method.value ? 'active' : ''}`}>
                      <input type="radio" name="paymentMethod" value={method.value} checked={form.paymentMethod === method.value} onChange={handleChange} />
                      <span className="payment-icon"><Icon size={20} /></span>
                      <span><strong>{method.label}</strong><small>{method.value === 'cash-on-delivery' ? 'Pay when your order arrives' : 'Transfer details shared after confirmation'}</small></span>
                      <i />
                    </label>
                  );
                })}
              </div>
              <p className="checkout-disclaimer"><Icons.Info size={15} /> This demo store does not charge cards online. Connect a payment gateway before live selling.</p>

              <button type="submit" className="btn btn-primary btn-large btn-block" disabled={submitting}>
                {submitting ? <><Icons.Loader2 className="spin" size={18} /> Placing order...</> : <>Place order <Icons.ArrowRight size={18} /></>}
              </button>
            </motion.form>
          </Reveal>

          <Reveal delay={0.08}>
            <aside className="checkout-summary">
              <div className="checkout-items-card">
                <h3>Your items</h3>
                {items.map((item) => <CartLineItem key={item._id} item={item} compact />)}
              </div>
              <CartSummary showCheckout={false} />
            </aside>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
