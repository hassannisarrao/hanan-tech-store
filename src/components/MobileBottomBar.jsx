import { NavLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, Grid2X2, Search, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';

export default function MobileBottomBar({ onOpenSearch }) {
  const { count, openCart } = useCart();
  const location = useLocation();

  const isHome = location.pathname === '/';
  const isShop = location.pathname === '/shop';

  return (
    <nav className="mobile-bottom-bar" aria-label="Mobile navigation">
      <div className="mobile-bottom-inner">
        <NavLink to="/" className={({ isActive }) => `bottom-tab ${isActive ? 'active' : ''}`}>
          <Home size={20} />
          <span>Home</span>
          {isHome && <motion.span className="tab-indicator" layoutId="activeTab" />}
        </NavLink>

        <NavLink to="/shop" className={({ isActive }) => `bottom-tab ${isActive ? 'active' : ''}`}>
          <Grid2X2 size={20} />
          <span>Shop</span>
          {isShop && <motion.span className="tab-indicator" layoutId="activeTab" />}
        </NavLink>

        <button type="button" className="bottom-tab search-tab" onClick={onOpenSearch}>
          <div className="search-tab-icon">
            <Search size={19} />
          </div>
          <span>Search</span>
        </button>

        <button type="button" className="bottom-tab cart-tab" onClick={openCart}>
          <div className="cart-tab-icon">
            <ShoppingBag size={20} />
            {count > 0 && <span className="cart-badge">{count}</span>}
          </div>
          <span>Bag</span>
        </button>
      </div>
    </nav>
  );
}
