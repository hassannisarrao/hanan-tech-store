import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Minus, Plus, Trash2 } from 'lucide-react';
import ProductVisual from './ProductVisual.jsx';
import { useCart } from '../context/CartContext.jsx';
import { formatPrice } from '../lib/format.js';

export default function CartLineItem({ item, compact = false }) {
  const { updateQuantity, removeItem } = useCart();
  const itemKey = item.cartKey || item._id;
  const maxQuantity = Math.max(1, Number(item.stock) || 99);
  const href = `/product/${item.slug || item._id}`;

  return (
    <motion.div layout className={`cart-line ${compact ? 'compact' : ''}`} exit={{ opacity: 0, x: 20 }}>
      <Link to={href} className="cart-line-visual">
        <ProductVisual product={item} compact />
      </Link>
      <div className="cart-line-info">
        <span className="cart-line-brand">{item.brand}</span>
        <Link to={href} className="cart-line-name">
          {item.name}
          {item.variantName ? <small className="cart-line-variant"> ({item.variantName})</small> : null}
        </Link>
        <span className="cart-line-unit">{formatPrice(item.price)} each</span>
        <div className="quantity-control small">
          <button
            type="button"
            onClick={() => updateQuantity(itemKey, item.quantity - 1)}
            aria-label="Decrease quantity"
          >
            <Minus size={14} />
          </button>
          <span>{item.quantity}</span>
          <button
            type="button"
            onClick={() => updateQuantity(itemKey, item.quantity + 1)}
            disabled={item.quantity >= maxQuantity}
            aria-label="Increase quantity"
          >
            <Plus size={14} />
          </button>
        </div>
      </div>
      <div className="cart-line-actions">
        <strong>{formatPrice(item.price * item.quantity)}</strong>
        <button type="button" onClick={() => removeItem(itemKey)} aria-label={`Remove ${item.name}`}>
          <Trash2 size={16} />
        </button>
      </div>
    </motion.div>
  );
}
