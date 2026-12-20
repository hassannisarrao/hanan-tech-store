import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import * as Icons from 'lucide-react';
import { ORDER_STATUSES } from '../../shared/catalog.js';
import { useOrder } from '../hooks/useCatalog.js';
import ProductVisual from '../components/ProductVisual.jsx';
import { EmptyState, Spinner } from '../components/Loader.jsx';
import { formatDate, formatPrice, titleCase } from '../lib/format.js';

const statusSteps = ORDER_STATUSES.filter((status) => status !== 'cancelled');

export default function OrderSuccess() {
  const { orderNumber } = useParams();
  const { order, loading, error } = useOrder(orderNumber);

  if (loading) {
    return <div className="section container"><Spinner label="Fetching your order" /></div>;
  }

  if (error || !order) {
    return (
      <div className="section container">
        <EmptyState
          icon={Icons.AlertCircle}
          title="Order not found"
          description={error || 'Double-check the order number and try again.'}
          action={<Link to="/shop" className="btn btn-primary">Back to shop</Link>}
        />
      </div>
    );
  }

  const currentIndex = statusSteps.indexOf(order.status);
  const isCancelled = order.status === 'cancelled';

  return (
    <div className="order-success-page">
      <section className="section container">
        <motion.div className="success-hero" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <motion.div className="success-check" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 18 }}>
            <Icons.Check size={36} />
          </motion.div>
          <span className="eyebrow"><Icons.BadgeCheck size={14} /> Order confirmed</span>
          <h1>Thank you, {order.customer.name.split(' ')[0]}.</h1>
          <p>Your order has been received. Keep this number for tracking and support.</p>
          <div className="order-number"><span>{order.orderNumber}</span><button type="button" onClick={() => navigator.clipboard?.writeText(order.orderNumber)}><Icons.Copy size={16} /> Copy</button></div>
          <div className="success-actions">
            <Link to="/shop" className="btn btn-primary">Continue shopping <Icons.ArrowRight size={17} /></Link>
            <Link to="/contact" className="btn btn-ghost">Need help?</Link>
          </div>
        </motion.div>

        {isCancelled && <div className="inline-error"><Icons.AlertCircle size={18} /> This order was cancelled. Contact Hanan support for assistance.</div>}

        <div className="order-detail-grid">
          <div className="order-panel">
            <h2>Order progress</h2>
            <div className="status-timeline">
              {statusSteps.map((status, index) => {
                const done = index <= currentIndex;
                const StepIcon = done ? Icons.Check : Icons.CircleDot;
                return (
                  <div className={`timeline-step ${done ? 'done' : ''}`} key={status}>
                    <span><StepIcon size={16} /></span>
                    <div><strong>{titleCase(status)}</strong><small>{done ? 'Completed or in progress' : 'Upcoming'}</small></div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="order-panel">
            <h2>Order details</h2>
            <div className="order-meta">
              <div><span>Placed</span><strong>{formatDate(order.createdAt)}</strong></div>
              <div><span>Status</span><strong>{titleCase(order.status)}</strong></div>
              <div><span>Payment</span><strong>{titleCase(order.paymentMethod)}</strong></div>
              <div><span>Delivery to</span><strong>{order.customer.city}</strong></div>
            </div>
            <div className="order-items">
              {order.items.map((item) => (
                <div className="order-item" key={`${item.product}-${item.name}`}>
                  <ProductVisual product={item} compact />
                  <div><strong>{item.name}</strong><span>{item.quantity} × {formatPrice(item.price)}</span></div>
                  <b>{formatPrice(item.price * item.quantity)}</b>
                </div>
              ))}
            </div>
            <div className="order-totals">
              <div><span>Subtotal</span><strong>{formatPrice(order.subtotal)}</strong></div>
              {order.discount > 0 && <div><span>Discount {order.coupon ? `(${order.coupon})` : ''}</span><strong>−{formatPrice(order.discount)}</strong></div>}
              <div><span>Delivery</span><strong>{order.shipping === 0 ? 'Free' : formatPrice(order.shipping)}</strong></div>
              <div className="grand"><span>Total paid</span><strong>{formatPrice(order.total)}</strong></div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
