import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function Logo({ compact = false }) {
  return (
    <Link to="/" className="logo" aria-label="Hanan Tech - حنان للتقنية">
      <motion.span
        className="logo-mark"
        whileHover={{ rotate: -8, scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
      >
        <span>H</span>
        <i />
      </motion.span>

      {!compact && (
        <div className="logo-text-group">
          <span className="logo-word">
            HANAN<span>tech</span>
          </span>
          <span className="logo-arabic-tag" dir="rtl">
            حنان للتقنية
          </span>
        </div>
      )}
    </Link>
  );
}
