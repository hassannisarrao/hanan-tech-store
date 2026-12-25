import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  Menu,
  Search,
  ShoppingBag,
  Sparkles,
  X,
  Smartphone,
  Laptop,
  Cable,
  Cpu,
  Headphones,
  ShieldCheck,
  Watch
} from 'lucide-react';
import Logo from './Logo.jsx';
import { useCart } from '../context/CartContext.jsx';
import { CATEGORIES } from '../../shared/catalog.js';

const navItems = [
  { to: '/', label: 'Home', match: (loc) => loc.pathname === '/' },
  { to: '/shop', label: 'Store', match: (loc) => loc.pathname === '/shop' && !loc.search.includes('sort=newest') },
  { to: '/shop?sort=newest', label: 'New Arrivals', match: (loc) => loc.pathname === '/shop' && loc.search.includes('sort=newest') },
  { to: '/track', label: 'Track Order', match: (loc) => loc.pathname.startsWith('/track') || loc.pathname.startsWith('/order') },
  { to: '/contact', label: 'Contact', match: (loc) => loc.pathname === '/contact' }
];

const categoryIcons = {
  smartphones: Smartphone,
  laptops: Laptop,
  accessories: Cable,
  components: Cpu,
  audio: Headphones,
  wearables: Watch,
  'new-tech': Sparkles
};

export default function Navbar({ onToggleSearch, searchOpen, setSearchOpen }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState('');
  const { count, openCart } = useCart();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 16);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    if (setSearchOpen) setSearchOpen(false);
  }, [location.pathname, location.search, setSearchOpen]);

  function handleSearchSubmit(event) {
    event.preventDefault();
    const trimmed = query.trim();
    navigate(trimmed ? `/shop?q=${encodeURIComponent(trimmed)}` : '/shop');
    if (setSearchOpen) setSearchOpen(false);
    setQuery('');
  }

  return (
    <header className={`site-header ${scrolled ? 'scrolled' : ''}`}>
      <div className="announcement-bar">
        <div className="announcement-inner container">
          <span className="announcement-item"><Sparkles size={13} /> Free Saudi-wide shipping over SAR 1,000</span>
          <span className="announcement-divider">•</span>
          <span className="announcement-item">Use promo <strong>HANAN10</strong> for 10% OFF</span>
          <span className="announcement-divider">•</span>
          <span className="announcement-item">Genuine KSA Warranty</span>
        </div>
      </div>

      <div className="container nav-inner">
        <Logo />

        <nav className="desktop-nav" aria-label="Main navigation">
          {navItems.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              className={`nav-link ${item.match(location) ? 'active' : ''}`}
            >
              {item.label}
            </Link>
          ))}
          <Link
            to="/admin"
            className={`admin-shortcut ${location.pathname === '/admin' || location.pathname.startsWith('/admin/') ? 'active' : ''}`}
          >
            <ShieldCheck size={15} />
            Admin Panel
          </Link>
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            className={`icon-button search-trigger ${searchOpen ? 'active' : ''}`}
            onClick={onToggleSearch}
            aria-label="Search products"
          >
            {searchOpen ? <X size={18} /> : <Search size={18} />}
          </button>



          <button type="button" className="cart-button" onClick={openCart} aria-label="Open cart">
            <ShoppingBag size={18} />
            <span className="cart-text">Bag</span>
            {count > 0 && (
              <motion.b key={count} initial={{ scale: 0.6 }} animate={{ scale: 1 }}>
                {count}
              </motion.b>
            )}
          </button>

          <button
            type="button"
            className="icon-button mobile-menu-button"
            onClick={() => setMenuOpen((current) => !current)}
            aria-label="Toggle menu"
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Floating Search Bar */}
      <AnimatePresence>
        {searchOpen && (
          <motion.form
            className="search-panel container"
            onSubmit={handleSearchSubmit}
            initial={{ opacity: 0, y: -16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="search-input-wrapper">
              <Search size={19} className="search-icon" />
              <input
                autoFocus
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search iPhone, Dell, RTX, Anker, Google..."
                aria-label="Search products"
              />
              {query && (
                <button type="button" className="clear-search" onClick={() => setQuery('')}>
                  <X size={16} />
                </button>
              )}
            </div>
            <button type="submit" className="btn btn-primary search-btn">
              Search <ArrowUpRight size={16} />
            </button>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Modern Mobile Slide-Down Overlay */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="mobile-menu-overlay"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="container mobile-menu-content">
              <div className="mobile-nav-links">
                {navItems.map((item) => (
                  <Link
                    key={item.label}
                    to={item.to}
                    className={`mobile-nav-item ${item.match(location) ? 'active' : ''}`}
                    onClick={() => setMenuOpen(false)}
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight size={18} className="arrow-icon" />
                  </Link>
                ))}
                <Link
                  to="/admin"
                  className={`mobile-nav-item ${location.pathname === '/admin' || location.pathname.startsWith('/admin/') ? 'active' : ''}`}
                  onClick={() => setMenuOpen(false)}
                >
                  <span>Admin Panel</span>
                  <ShieldCheck size={18} />
                </Link>
              </div>

              <div className="mobile-categories-section">
                <span className="mobile-section-title">Explore Categories</span>
                <div className="mobile-cat-grid">
                  {CATEGORIES.map((cat) => {
                    const CatIcon = categoryIcons[cat.id] || Sparkles;
                    return (
                      <Link
                        key={cat.id}
                        to={`/shop?category=${cat.id}`}
                        className="mobile-cat-chip"
                        onClick={() => setMenuOpen(false)}
                      >
                        <CatIcon size={15} />
                        <span>{cat.label}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>


            </div>
          </motion.div>
        )}
      </AnimatePresence>


    </header>
  );
}
