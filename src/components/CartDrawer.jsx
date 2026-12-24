import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ShoppingBag, X } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import CartLineItem from './CartLineItem.jsx';
import CartSummary from './CartSummary.jsx';
import { EmptyState } from './Loader.jsx';

export default function CartDrawer() {
  const { items, isOpen, closeCart } = useCart();

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKey = (event) => {
      if (event.key === 'Escape') closeCart();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKey);
    };
  }, [isOpen, closeCart]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            className="drawer-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
          />
          <motion.aside
            className="cart-drawer"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 260, damping: 30 }}
            aria-label="Shopping cart"
          >
            <header className="drawer-header">
              <div>
                <span className="eyebrow"><ShoppingBag size={14} /> Your bag</span>
                <h2>Shopping cart</h2>
              </div>
              <button type="button" className="icon-button" onClick={closeCart} aria-label="Close cart">
                <X size={20} />
              </button>
            </header>

            <div className="drawer-body">
              {items.length === 0 ? (
                <EmptyState
                  icon={ShoppingBag}
                  title="Your bag is waiting"
                  description="Explore the latest phones, laptops and tech essentials to get started."
                  action={<Link to="/shop" className="btn btn-primary" onClick={closeCart}>Browse products</Link>}
                />
              ) : (
                <div className="cart-line-list">
                  <AnimatePresence initial={false}>
                    {items.map((item) => <CartLineItem key={item.cartKey || item._id} item={item} compact />)}
                  </AnimatePresence>
                </div>
              )}
            </div>

            {items.length > 0 && (
              <footer className="drawer-footer">
                <CartSummary />
                <Link to="/cart" className="text-link centered" onClick={closeCart}>
                  Open full cart <ArrowRight size={15} />
                </Link>
              </footer>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
