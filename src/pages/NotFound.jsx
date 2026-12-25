import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import * as Icons from 'lucide-react';
import Admin from './Admin.jsx';

export default function NotFound() {
  const location = useLocation();
  const normalizedPath = location.pathname.toLowerCase();
  if (normalizedPath === '/admin' || normalizedPath.startsWith('/admin/')) {
    return <Admin />;
  }

  return (
    <section className="section not-found-page container">
      <motion.div className="not-found-visual" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
        <span>4</span><motion.i animate={{ rotate: 360 }} transition={{ duration: 12, repeat: Infinity, ease: 'linear' }} /><span>4</span>
      </motion.div>
      <span className="eyebrow"><Icons.Compass size={14} /> Lost signal</span>
      <h1>This page went off-grid.</h1>
      <p>The link may be old, or the product has moved. Let's get you back to the good stuff.</p>
      <div className="hero-actions centered">
        <Link to="/" className="btn btn-primary btn-large">Back home <Icons.ArrowRight size={18} /></Link>
        <Link to="/shop" className="btn btn-ghost btn-large">Browse shop</Link>
      </div>
    </section>
  );
}