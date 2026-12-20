import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Facebook,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Send,
  Twitter
} from 'lucide-react';
import Logo from './Logo.jsx';
import { CATEGORIES } from '../../shared/catalog.js';
import { inquiriesApi } from '../lib/api.js';
import { useToast } from '../context/ToastContext.jsx';

const socialLinks = [
  { icon: Instagram, label: 'Instagram', href: 'https://instagram.com' },
  { icon: Facebook, label: 'Facebook', href: 'https://facebook.com' },
  { icon: Twitter, label: 'X / Twitter', href: 'https://x.com' },
  { icon: Linkedin, label: 'LinkedIn', href: 'https://linkedin.com' }
];

export default function Footer() {
  const [email, setEmail] = useState('');
  const [sending, setSending] = useState(false);
  const toast = useToast();

  async function handleSubscribe(event) {
    event.preventDefault();
    if (!email.trim()) return;
    setSending(true);
    try {
      await inquiriesApi.create({ type: 'newsletter', email: email.trim() });
      toast.success('You are on the Hanan list');
      setEmail('');
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-newsletter">
          <div>
            <span className="eyebrow"><Send size={14} /> Hanan Insider</span>
            <h2>Early drops. Better prices. Zero noise.</h2>
            <p>Get new arrivals, launch alerts and member-only offers in your inbox.</p>
          </div>
          <form onSubmit={handleSubscribe}>
            <div className="newsletter-input">
              <Mail size={18} />
              <input
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                aria-label="Email address"
              />
              <motion.button whileTap={{ scale: 0.96 }} type="submit" disabled={sending}>
                {sending ? 'Joining...' : 'Join'} <ArrowRight size={16} />
              </motion.button>
            </div>
            <small>No spam. Unsubscribe any time.</small>
          </form>
        </div>

        <div className="footer-grid">
          <div className="footer-brand">
            <Logo />
            <p>A modern tech house for flagship phones, powerful laptops, smart accessories and the gadgets that come next.</p>
            <div className="social-row">
              {socialLinks.map((social) => {
                const Icon = social.icon;
                return (
                  <a key={social.label} href={social.href} target="_blank" rel="noreferrer" aria-label={social.label}>
                    <Icon size={17} />
                  </a>
                );
              })}
            </div>
          </div>
          <div className="footer-column">
            <h4>Explore</h4>
            {CATEGORIES.slice(0, 5).map((category) => (
              <Link key={category.id} to={`/shop?category=${category.id}`}>{category.label}</Link>
            ))}
          </div>
          <div className="footer-column">
            <h4>Support</h4>
            <Link to="/contact">Contact us</Link>
            <Link to="/shop?sort=newest">New arrivals</Link>
            <Link to="/cart">Your cart</Link>
            <Link to="/admin">Admin dashboard</Link>
            <Link to="/shop">Track an order</Link>
          </div>
          <div className="footer-column footer-contact">
            <h4>Visit & talk</h4>
            <p><MapPin size={15} /> Riyadh, Saudi Arabia</p>
            <p><Phone size={15} /> +966 50 000 0000</p>
            <p><Mail size={15} /> hello@hanan.sa</p>
            <span>Sat–Thu · 10:00 AM – 10:00 PM</span>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Hanan Tech House. Built for the next generation of tech.</span>
          <div className="payment-pills">
            <span>VISA</span><span>Mastercard</span><span>Apple Pay</span><span>COD</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
