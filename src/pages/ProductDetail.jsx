import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import * as Icons from 'lucide-react';
import { CATEGORIES, TONES, TONE_VALUES } from '../../shared/catalog.js';
import { useProduct, useProducts } from '../hooks/useCatalog.js';
import ProductVisual from '../components/ProductVisual.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { EmptyState, Spinner } from '../components/Loader.jsx';
import Reveal from '../components/Reveal.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { discountPercent, formatPrice, titleCase } from '../lib/format.js';

const tabs = [
  { id: 'overview', label: 'Overview' },
  { id: 'specs', label: 'Specifications' },
  { id: 'delivery', label: 'Delivery & returns' }
];

export default function ProductDetail() {
  const { identifier } = useParams();
  const navigate = useNavigate();
  const { item: product, loading, error } = useProduct(identifier);
  const relatedData = useProducts(
    { category: product?.category, limit: 5, sort: 'featured' },
    { skip: !product?.category }
  );
  const { addItem } = useCart();
  const toast = useToast();
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('overview');
  const [activeTone, setActiveTone] = useState('aurora');
  const [selectedVariant, setSelectedVariant] = useState(null);

  useEffect(() => {
    setActiveTone(product?.colorway || 'aurora');
    setQuantity(1);
    if (product?.variants && product.variants.length > 0) {
      setSelectedVariant(product.variants[0]);
    } else {
      setSelectedVariant(null);
    }
  }, [product?._id, product?.colorway, product?.variants]);

  if (loading) {
    return <div className="section container"><Spinner label="Loading product details" /></div>;
  }

  if (error || !product) {
    return (
      <div className="section container">
        <EmptyState
          icon={Icons.AlertCircle}
          title="Product not found"
          description={error || 'This product may have been removed or the link is incorrect.'}
          action={<Link to="/shop" className="btn btn-primary">Back to store</Link>}
        />
      </div>
    );
  }

  const currentPrice = selectedVariant?.price ? Number(selectedVariant.price) : Number(product.price);
  const currentImage = selectedVariant?.image || product.image;
  const currentStock = selectedVariant?.stock !== undefined ? Number(selectedVariant.stock) : Number(product.stock);
  const discount = discountPercent(currentPrice, product.oldPrice);
  const categoryLabel = CATEGORIES.find((item) => item.id === product.category)?.label || titleCase(product.category);
  const visualProduct = { ...product, price: currentPrice, image: currentImage, colorway: activeTone };
  const isOutOfStock = currentStock === 0;
  const related = relatedData.items.filter((item) => item._id !== product._id).slice(0, 3);

  function handleAdd() {
    const itemToAdd = {
      ...product,
      price: currentPrice,
      stock: currentStock,
      image: currentImage,
      selectedVariant: selectedVariant ? selectedVariant.name : null
    };
    addItem(itemToAdd, quantity, true);
    toast.success(`${product.name}${selectedVariant ? ` (${selectedVariant.name})` : ''} added to bag`);
  }

  function handleBuyNow() {
    const itemToAdd = {
      ...product,
      price: currentPrice,
      stock: currentStock,
      image: currentImage,
      selectedVariant: selectedVariant ? selectedVariant.name : null
    };
    addItem(itemToAdd, quantity, false);
    navigate('/checkout');
  }

  return (
    <div className="product-detail-page">
      <div className="container breadcrumbs">
        <Link to="/">Home</Link><Icons.ChevronRight size={14} />
        <Link to="/shop">Store</Link><Icons.ChevronRight size={14} />
        <Link to={`/shop?category=${product.category}`}>{categoryLabel}</Link><Icons.ChevronRight size={14} />
        <span>{product.name}</span>
      </div>

      <section className="container detail-grid">
        <Reveal className="detail-gallery">
          <motion.div className="detail-visual" key={currentImage || activeTone} initial={{ opacity: 0.4, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }}>
            <ProductVisual product={visualProduct} className="large" />
            <span className="detail-floating-label"><Icons.Sparkles size={14} /> KSA Genuine Guarantee</span>
          </motion.div>

          {/* COLOR / VARIANT SELECTION CHIPS */}
          {product.variants && product.variants.length > 0 && (
            <div className="variant-selection-section">
              <span className="thumb-label">Select Color / Option:</span>
              <div className="variant-buttons-row">
                {product.variants.map((v, i) => (
                  <button
                    key={i}
                    type="button"
                    className={`variant-chip-btn ${selectedVariant?.name === v.name ? 'active' : ''}`}
                    onClick={() => setSelectedVariant(v)}
                  >
                    {v.color && <span className="color-dot" style={{ backgroundColor: v.color.toLowerCase() }} />}
                    <span>{v.name}</span>
                    <small>{formatPrice(v.price)}</small>
                  </button>
                ))}
              </div>
            </div>
          )}

          {!currentImage && (
            <div className="detail-thumbs">
              <span className="thumb-label">Display Finish:</span>
              {TONE_VALUES.slice(0, 5).map((tone) => (
                <button
                  key={tone}
                  type="button"
                  className={`thumb-btn ${activeTone === tone ? 'active' : ''}`}
                  style={{ '--swatch': TONES[tone].a }}
                  onClick={() => setActiveTone(tone)}
                  aria-label={`Show ${tone} finish`}
                >
                  <span />
                </button>
              ))}
            </div>
          )}
        </Reveal>

        <Reveal className="detail-info" delay={0.08}>
          <div className="detail-topline">
            <span className="eyebrow">{product.brand} · {categoryLabel}</span>
            {product.badge && <span className="detail-badge">{product.badge}</span>}
          </div>

          <h1>{product.name} {selectedVariant ? `- ${selectedVariant.name}` : ''}</h1>

          <div className="detail-rating">
            <span className="stars" aria-label={`Rated ${Number(product.rating || 4.8).toFixed(1)} out of 5`}>
              {Array.from({ length: 5 }, (_, index) => {
                const filled = index < Math.round(Number(product.rating || 4.8));
                return <Icons.Star key={index} size={15} fill={filled ? 'currentColor' : 'none'} />;
              })}
            </span>
            <strong>{Number(product.rating || 4.8).toFixed(1)}</strong>
            <span>({product.reviewCount || 42} reviews)</span>
            <span className="dot" />
            <span className={isOutOfStock ? 'stock out' : 'stock'}>
              {isOutOfStock ? 'Out of stock' : `${currentStock} in stock`}
            </span>
          </div>

          <div className="detail-price">
            <strong>{formatPrice(currentPrice)}</strong>
            {product.oldPrice && <s>{formatPrice(product.oldPrice)}</s>}
            {discount > 0 && <span>Save {discount}%</span>}
          </div>

          <p className="detail-summary">{product.shortDescription}</p>

          <div className="spec-preview">
            {(product.specs || []).slice(0, 4).map((spec) => (
              <div key={`${spec.label}-${spec.value}`}>
                <span>{spec.label}</span>
                <strong>{spec.value}</strong>
              </div>
            ))}
          </div>

          <div className="purchase-row">
            <div className="quantity-control">
              <button type="button" onClick={() => setQuantity((current) => Math.max(1, current - 1))} aria-label="Decrease quantity">
                <Icons.Minus size={16} />
              </button>
              <span>{quantity}</span>
              <button type="button" onClick={() => setQuantity((current) => Math.min(Number(currentStock) || 99, current + 1))} aria-label="Increase quantity">
                <Icons.Plus size={16} />
              </button>
            </div>

            <button type="button" className="btn btn-primary btn-large flex-1" onClick={handleAdd} disabled={isOutOfStock}>
              <Icons.ShoppingBag size={18} /> Add to Bag
            </button>
          </div>

          <button type="button" className="btn btn-outline btn-block buy-now-btn" onClick={handleBuyNow} disabled={isOutOfStock}>
            Buy Now <Icons.ArrowRight size={17} />
          </button>

          <div className="detail-assurances">
            <span><Icons.ShieldCheck size={16} /> {product.warranty || '1 year warranty'}</span>
            <span><Icons.Truck size={16} /> Free KSA delivery over SAR 1,000</span>
            <span><Icons.RefreshCw size={16} /> 7-day easy returns</span>
          </div>
        </Reveal>
      </section>

      <section className="section detail-tabs-section">
        <div className="container">
          <div className="tabs-head">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={activeTab === tab.id ? 'active' : ''}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              className="tab-panel"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25 }}
            >
              {activeTab === 'overview' && (
                <div className="overview-panel">
                  <div>
                    <h3>Engineered for performance & style.</h3>
                    <p>{product.description}</p>
                  </div>
                  <div className="tag-cloud">
                    {(product.tags || []).map((tag) => <span key={tag}>#{tag}</span>)}
                  </div>
                </div>
              )}
              {activeTab === 'specs' && (
                <div className="spec-grid">
                  {(product.specs || []).map((spec) => (
                    <div key={`${spec.label}-${spec.value}`}>
                      <span>{spec.label}</span>
                      <strong>{spec.value}</strong>
                    </div>
                  ))}
                </div>
              )}
              {activeTab === 'delivery' && (
                <div className="delivery-panel">
                  <div className="delivery-card">
                    <Icons.Truck size={22} />
                    <h4>Inspected & Fast Dispatch</h4>
                    <p>Every order is double-checked and securely packed before dispatch across Saudi Arabia.</p>
                  </div>
                  <div className="delivery-card">
                    <Icons.ShieldCheck size={22} />
                    <h4>Warranty Support</h4>
                    <p>{product.warranty || '1 year warranty'} with local KSA assistance from the Hanan team.</p>
                  </div>
                  <div className="delivery-card">
                    <Icons.RefreshCw size={22} />
                    <h4>7-Day Easy Return</h4>
                    <p>Hassle-free return policy on unused products in original seal and packaging.</p>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section related-section">
          <div className="container">
            <Reveal className="section-heading split">
              <div>
                <span className="eyebrow"><Icons.Layers size={14} /> You may also like</span>
                <h2>Complete your setup.</h2>
              </div>
              <Link to={`/shop?category=${product.category}`} className="text-link">
                More in {categoryLabel} <Icons.ArrowUpRight size={16} />
              </Link>
            </Reveal>
            <div className="product-grid three-col">
              {related.map((item, index) => <ProductCard key={item._id} product={item} index={index} />)}
            </div>
          </div>
        </section>
      )}

      {/* Sticky Bottom Bar for Mobile Purchase */}
      <div className="mobile-sticky-buy-bar">
        <div className="mobile-buy-info">
          <span className="mobile-buy-name">{product.name}</span>
          <strong className="mobile-buy-price">{formatPrice(currentPrice)}</strong>
        </div>
        <button
          type="button"
          className="btn btn-primary btn-sm mobile-buy-btn"
          onClick={handleAdd}
          disabled={isOutOfStock}
        >
          <Icons.ShoppingBag size={16} />
          <span>Add</span>
        </button>
      </div>
    </div>
  );
}
