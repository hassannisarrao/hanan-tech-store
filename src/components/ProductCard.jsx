import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight, Heart, Plus, Star, Check } from 'lucide-react';
import ProductVisual from './ProductVisual.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { discountPercent, formatPrice } from '../lib/format.js';

const WISHLIST_KEY = 'hanan-wishlist-v1';

function readWishlist() {
  try {
    const stored = JSON.parse(localStorage.getItem(WISHLIST_KEY) || '[]');
    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
}

export default function ProductCard({ product, index = 0 }) {
  const productId = product._id || product.id;
  const href = `/product/${product.slug || productId}`;
  const [liked, setLiked] = useState(() => readWishlist().includes(productId));
  const [added, setAdded] = useState(false);
  const { addItem } = useCart();
  const toast = useToast();
  const discount = discountPercent(product.price, product.oldPrice);

  function toggleWishlist(event) {
    event.preventDefault();
    event.stopPropagation();
    const current = readWishlist();
    const next = liked ? current.filter((id) => id !== productId) : [...current, productId];
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(next));
    setLiked(!liked);
    toast.info(liked ? 'Removed from wishlist' : 'Saved to wishlist');
  }

  function handleAdd(event) {
    event.preventDefault();
    event.stopPropagation();
    addItem(product, 1, false);
    setAdded(true);
    toast.success(`${product.name} added to bag`);
    setTimeout(() => setAdded(false), 1800);
  }

  function handlePointerMove(event) {
    const bounds = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty('--pointer-x', `${event.clientX - bounds.left}px`);
    event.currentTarget.style.setProperty('--pointer-y', `${event.clientY - bounds.top}px`);
  }

  return (
    <motion.article
      className="product-card"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.04, 0.25) }}
      whileHover={{ y: -6 }}
      onPointerMove={handlePointerMove}
    >
      <Link to={href} className="card-link">
        <div className="card-visual">
          <ProductVisual product={product} />
          
          <div className="card-badge-container">
            {(product.badge || product.isNewArrival) && (
              <span className="card-badge">{product.badge || 'New'}</span>
            )}
            {discount > 0 && <span className="discount-badge">-{discount}%</span>}
          </div>

          <button
            type="button"
            className={`card-wishlist-btn ${liked ? 'active' : ''}`}
            onClick={toggleWishlist}
            aria-label={liked ? 'Remove from wishlist' : 'Save to wishlist'}
          >
            <Heart size={16} fill={liked ? 'currentColor' : 'none'} />
          </button>
        </div>

        <div className="card-body">
          <div className="card-meta">
            <span className="card-brand">{product.brand}</span>
            <span className="card-rating">
              <Star size={12} fill="currentColor" /> {Number(product.rating || 4.8).toFixed(1)}
            </span>
          </div>

          <h3 className="card-title">{product.name}</h3>
          <p className="card-desc">{product.shortDescription}</p>

          <div className="card-footer">
            <div className="price-stack">
              <span className="current-price">{formatPrice(product.price)}</span>
              {product.oldPrice && <s className="old-price">{formatPrice(product.oldPrice)}</s>}
            </div>

            <button
              type="button"
              className={`quick-add-btn ${added ? 'added' : ''}`}
              onClick={handleAdd}
              disabled={Number(product.stock) === 0}
              aria-label={`Add ${product.name} to bag`}
            >
              {added ? <Check size={16} /> : <Plus size={16} />}
              <span className="quick-add-text">Add</span>
            </button>
          </div>
        </div>
      </Link>

      {Number(product.stock) === 0 && <span className="sold-out-pill">Sold out</span>}
    </motion.article>
  );
}
