import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import * as Icons from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import CartLineItem from '../components/CartLineItem.jsx';
import CartSummary from '../components/CartSummary.jsx';
import { EmptyState } from '../components/Loader.jsx';
import Reveal from '../components/Reveal.jsx';

export default function Cart() {
  const { items } = useCart();

  return (
    <div className="cart-page">
      <section className="page-hero compact-hero">
        <div className="container">
          <Reveal>
            <span className="eyebrow"><Icons.ShoppingBag size={14} /> Your selection</span>
            <h1>Shopping cart</h1>
            <p>Review your gear, adjust quantities and move to a secure checkout.</p>
          </Reveal>
        </div>
        <div className="page-hero-orb" aria-hidden="true" />
      </section>

      <section className="section cart-section">
        <div className="container">
          {items.length === 0 ? (
            <EmptyState
              icon={Icons.ShoppingBag}
              title="Your cart is empty"
              description="Discover flagship phones, laptops and future-ready tech picked by Hanan."
              action={<Link to="/shop" className="btn btn-primary">Start shopping <Icons.ArrowRight size={17} /></Link>}
            />
          ) : (
            <Reveal className="cart-page-grid">
              <div className="cart-page-items">
                <div className="cart-page-head">
                  <h2>Items in your bag</h2>
                  <Link to="/shop" className="text-link">Continue shopping <Icons.ArrowUpRight size={15} /></Link>
                </div>
                <AnimatePresence initial={false}>
                  {items.map((item) => <CartLineItem key={item.cartKey || item._id} item={item} />)}
                </AnimatePresence>
                <motion.div className="cart-note" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <Icons.ShieldCheck size={18} />
                  <span>Stock and prices are confirmed again by the server when you place the order.</span>
                </motion.div>
              </div>
              <aside className="cart-page-summary"><CartSummary /></aside>
            </Reveal>
          )}
        </div>
      </section>
    </div>
  );
}
