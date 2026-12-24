import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as Icons from 'lucide-react';
import Reveal from '../components/Reveal.jsx';
import { ordersApi } from '../lib/api.js';

export default function TrackOrder() {
  const [orderNumber, setOrderNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  async function handleLookup(event) {
    event.preventDefault();
    const trimmed = orderNumber.trim().toUpperCase();
    if (!trimmed) return;
    setLoading(true);
    setError('');
    try {
      await ordersApi.lookup(trimmed);
      navigate(`/order/${encodeURIComponent(trimmed)}`);
    } catch (err) {
      setError(err.message || 'Order not found. Check your order number and try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="track-page">
      <section className="page-hero compact-hero">
        <div className="container">
          <Reveal>
            <span className="eyebrow"><Icons.PackageSearch size={14} /> Order status</span>
            <h1>Track your order</h1>
            <p>Enter the order number from your confirmation screen to view live dispatch status.</p>
          </Reveal>
        </div>
      </section>

      <section className="section">
        <div className="container" style={{ maxWidth: 560 }}>
          <form className="checkout-form" onSubmit={handleLookup}>
            <label htmlFor="track-order-input">
              <span>Order number *</span>
              <input
                id="track-order-input"
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
                placeholder="e.g. HN-M1ABC2-XY34"
                required
                autoComplete="off"
              />
            </label>
            {error && (
              <p className="form-message error" style={{ marginTop: 12 }}>
                <Icons.AlertCircle size={15} /> {error}
              </p>
            )}
            <button type="submit" className="btn btn-primary btn-large btn-block" disabled={loading} style={{ marginTop: 18 }}>
              {loading ? <><Icons.Loader2 className="spin" size={18} /> Checking...</> : <>View order status <Icons.ArrowRight size={17} /></>}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
