import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LockKeyhole, Sparkles, ArrowRight, Loader2, X, ShieldCheck } from 'lucide-react';
import { authApi } from '../lib/api.js';
import { useToast } from '../context/ToastContext.jsx';

const TOKEN_KEY = 'hanan-admin-token';

export default function AdminLoginModal({ isOpen, onClose }) {
  const [form, setForm] = useState({ email: 'owner@hanan.sa', password: '' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();

  if (!isOpen) return null;

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await authApi.login(form);
      localStorage.setItem(TOKEN_KEY, response.token);
      toast.success(`Welcome back, ${response.admin.name}`);
      onClose();
      navigate('/admin');
    } catch (err) {
      toast.error(err.message || 'Invalid admin credentials');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fullscreen-modal-overlay" onClick={onClose}>
      <motion.div
        className="admin-login-modal-card"
        initial={{ opacity: 0, scale: 0.94, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 20 }}
        transition={{ type: 'spring', stiffness: 300, damping: 26 }}
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" className="close-admin-modal-btn" onClick={onClose} aria-label="Close modal">
          <X size={18} />
        </button>

        <div className="admin-modal-badge">
          <Sparkles size={14} />
          <span>HANAN CONTROL PANEL</span>
        </div>

        <div className="admin-modal-top">
          <div className="shield-icon-circle">
            <LockKeyhole size={24} />
          </div>
          <h2>Admin Portal Login</h2>
          <p>Enter your owner credentials to open the store control dashboard.</p>
        </div>

        <form onSubmit={handleSubmit} className="admin-modal-form">
          <label className="admin-input-group">
            <span>Admin Email Address</span>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              required
              placeholder="owner@hanan.sa"
            />
          </label>

          <label className="admin-input-group">
            <span>Password</span>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              required
              placeholder="••••••••"
            />
          </label>

          <div className="admin-credentials-hint">
            <ShieldCheck size={14} />
            <span>Default Owner Login: <strong>owner@hanan.sa</strong> / <strong>ChangeMe123!</strong></span>
          </div>

          <button type="submit" className="btn btn-primary btn-large btn-block" disabled={loading}>
            {loading ? (
              <><Loader2 className="spin" size={18} /> Authenticating...</>
            ) : (
              <>Sign in to Dashboard <ArrowRight size={18} /></>
            )}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
