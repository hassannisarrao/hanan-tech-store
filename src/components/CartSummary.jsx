import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Tag, Truck, X } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import { COUPONS, SHIPPING_FEE, SHIPPING_FREE_THRESHOLD } from '../../shared/catalog.js';
import { formatPrice } from '../lib/format.js';

export default function CartSummary({ showCheckout = true }) {
  const {
    items,
    subtotal,
    discount,
    shipping,
    total,
    coupon,
    applyCoupon,
    clearCoupon,
    freeShippingRemaining,
    closeCart
  } = useCart();
  const [code, setCode] = useState(coupon?.code || '');
  const [message, setMessage] = useState('');

  useEffect(() => {
    setCode(coupon?.code || '');
  }, [coupon]);

  function handleApply(event) {
    event.preventDefault();
    const result = applyCoupon(code);
    setMessage(result.message);
    if (result.ok) setCode(result.code);
  }

  const shippingProgress = Math.min(100, (subtotal / SHIPPING_FREE_THRESHOLD) * 100);

  return (
    <div className="cart-summary">
      <div className="summary-heading">
        <h3>Order summary</h3>
        <span>{items.length} {items.length === 1 ? 'item' : 'items'}</span>
      </div>

      <div className="shipping-progress">
        <div className="shipping-progress-label">
          <Truck size={15} />
          {freeShippingRemaining > 0 ? (
            <span>Add {formatPrice(freeShippingRemaining)} for free delivery</span>
          ) : (
            <span>Free delivery unlocked</span>
          )}
        </div>
        <div className="progress-track"><span style={{ width: `${shippingProgress}%` }} /></div>
      </div>

      {coupon ? (
        <div className="coupon-applied">
          <span><Check size={16} /> {coupon.code} · {coupon.label}</span>
          <button type="button" onClick={() => { clearCoupon(); setMessage(''); }} aria-label="Remove coupon">
            <X size={16} />
          </button>
        </div>
      ) : (
        <form className="coupon-form" onSubmit={handleApply}>
          <label htmlFor="coupon-code"><Tag size={15} /> Coupon code</label>
          <div className="coupon-input-row">
            <input
              id="coupon-code"
              value={code}
              onChange={(event) => setCode(event.target.value)}
              placeholder="HANAN10"
              autoComplete="off"
            />
            <button type="submit">Apply</button>
          </div>
          <small>Try {Object.keys(COUPONS).join(' or ')}</small>
        </form>
      )}
      {message && !coupon && <p className="form-message error">{message}</p>}
      {message && coupon && <p className="form-message success">{message}</p>}

      <div className="summary-lines">
        <div><span>Subtotal</span><strong>{formatPrice(subtotal)}</strong></div>
        {discount > 0 && <div className="discount-line"><span>Discount</span><strong>−{formatPrice(discount)}</strong></div>}
        <div><span>Delivery</span><strong>{shipping === 0 ? 'Free' : formatPrice(SHIPPING_FEE)}</strong></div>
      </div>
      <div className="summary-total">
        <span>Total</span>
        <strong>{formatPrice(total)}</strong>
      </div>

      {showCheckout && (
        items.length > 0 ? (
          <Link to="/checkout" className="btn btn-primary btn-block" onClick={closeCart}>
            Secure checkout <ArrowRight size={17} />
          </Link>
        ) : (
          <button type="button" className="btn btn-primary btn-block" disabled>
            Secure checkout
          </button>
        )
      )}
      <p className="secure-note">Prices verified again by the server at checkout.</p>
    </div>
  );
}
