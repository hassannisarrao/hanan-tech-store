import { motion } from 'framer-motion';
import { Package, Loader2 } from 'lucide-react';

export function ProductSkeletonGrid({ count = 8 }) {
  return (
    <div className="product-grid">
      {Array.from({ length: count }, (unused, index) => (
        <div className="skeleton-card" key={index}>
          <div className="skeleton-visual shimmer" />
          <div className="skeleton-line shimmer wide" />
          <div className="skeleton-line shimmer" />
          <div className="skeleton-line shimmer short" />
        </div>
      ))}
    </div>
  );
}

export function Spinner({ label = 'Loading' }) {
  return (
    <div className="spinner-wrap">
      <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}>
        <Loader2 size={30} />
      </motion.div>
      <span>{label}...</span>
    </div>
  );
}

export function EmptyState({ icon: Icon = Package, title, description, action }) {
  return (
    <div className="empty-state">
      <motion.div className="empty-icon" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
        <Icon size={34} />
      </motion.div>
      <h3>{title}</h3>
      <p>{description}</p>
      {action}
    </div>
  );
}
