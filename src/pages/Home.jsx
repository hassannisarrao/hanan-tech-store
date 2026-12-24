import { useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import * as Icons from 'lucide-react';
import { CATEGORIES } from '../../shared/catalog.js';
import { useCategories, useProducts } from '../hooks/useCatalog.js';
import ProductCard from '../components/ProductCard.jsx';
import CategoryStories from '../components/CategoryStories.jsx';
import { ProductSkeletonGrid } from '../components/Loader.jsx';
import Reveal from '../components/Reveal.jsx';

const heroProof = [
  { value: '100% Genuine', label: 'Authorized KSA distribution', icon: 'ShieldCheck' },
  { value: '24h Dispatch', label: 'Riyadh, Jeddah & Dammam', icon: 'Truck' }
];

export default function Home() {
  const navigate = useNavigate();
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const heroY = useTransform(scrollYProgress, [0, 1], ['0%', '12%']);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.35]);

  const featuredQuery = useProducts({ featured: true, limit: 8 });
  const newArrivalsQuery = useProducts({ isNewArrival: true, limit: 4 });
  const categoriesQuery = useCategories();

  const categoryItems = categoriesQuery.items.length
    ? categoriesQuery.items
    : CATEGORIES.map((cat) => ({ ...cat, count: null }));

  return (
    <div className="home-page">
      {/* HERO SECTION */}
      <section className="hero" ref={heroRef}>
        <div className="container hero-grid">
          <motion.div className="hero-copy" style={{ y: heroY, opacity: heroOpacity }}>
            <div className="hero-badge-wrap">
              <span className="eyebrow">Riyadh · Saudi-wide Express Delivery</span>
            </div>

            <h1 className="hero-title">
              Precision hardware, <br />
              <span className="hero-title-muted">delivered today.</span>
            </h1>

            <p className="hero-lead">
              Flagship phones, creator laptops, 140W GaN charging, and PC components backed by local warranty.
            </p>

            <div className="hero-actions">
              <Link to="/shop" className="btn btn-primary btn-large">
                Shop all products <Icons.ArrowRight size={18} />
              </Link>
              <Link to="/shop?category=smartphones" className="btn btn-ghost btn-large">
                Smartphones
              </Link>
            </div>

            <div className="hero-proof-bar">
              {heroProof.map((stat) => {
                const Icon = Icons[stat.icon] || Icons.CheckCircle2;
                return (
                  <div key={stat.label} className="proof-item">
                    <Icon size={18} className="proof-icon" />
                    <div>
                      <strong>{stat.value}</strong>
                      <span>{stat.label}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>

          <div className="hero-stage">
            <div className="hero-media-box">
              <video autoPlay loop muted playsInline poster="/media/hanan-poster.jpg">
                <source src="/media/hanan-motion.mp4" type="video/mp4" />
              </video>
              <div className="media-overlay-gradient" />
              <div className="media-caption">
                <span>Hanan Hardware Studio</span>
                <span>Riyadh · KSA</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORY STORIES */}
      <CategoryStories onSelectCategory={(catId) => navigate(`/shop?category=${catId}`)} />

      {/* CATEGORIES GRID */}
      <section className="section category-section">
        <div className="container">
          <Reveal className="section-heading split">
            <div>
              <span className="eyebrow"><Icons.Grid2X2 size={13} /> Departments</span>
              <h2>Shop by category</h2>
            </div>
            <Link to="/shop" className="text-link">
              All departments <Icons.ArrowUpRight size={16} />
            </Link>
          </Reveal>

          <div className="category-grid">
            {categoryItems.map((category, index) => {
              const Icon = Icons[category.icon] || Icons.Package;
              return (
                <Reveal key={category.id} delay={index * 0.03}>
                  <Link
                    to={`/shop?category=${category.id}`}
                    className="category-card"
                    style={{ '--accent': category.accent }}
                  >
                    <div className="category-card-top">
                      <span className="category-icon"><Icon size={20} /></span>
                      <Icons.ArrowUpRight size={17} className="category-arrow" />
                    </div>
                    <span className="category-count">
                      {category.count != null ? `${category.count} items · ` : ''}{category.blurb}
                    </span>
                    <h3>{category.label}</h3>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="section featured-section">
        <div className="container">
          <Reveal className="section-heading split">
            <div>
              <span className="eyebrow"><Icons.Star size={13} /> Featured</span>
              <h2>Flagship hardware lineup</h2>
            </div>
            <Link to="/shop" className="text-link">
              View all products <Icons.ArrowUpRight size={16} />
            </Link>
          </Reveal>

          {featuredQuery.loading ? (
            <ProductSkeletonGrid count={8} />
          ) : featuredQuery.error ? (
            <div className="inline-error"><Icons.AlertCircle size={18} /> {featuredQuery.error}</div>
          ) : (
            <div className="product-grid four-col">
              {featuredQuery.items.map((product, index) => (
                <ProductCard key={product._id} product={product} index={index} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* NEW ARRIVALS */}
      {!newArrivalsQuery.loading && newArrivalsQuery.items.length > 0 && (
        <section className="section">
          <div className="container">
            <Reveal className="section-heading split">
              <div>
                <span className="eyebrow"><Icons.Zap size={13} /> Just landed</span>
                <h2>Latest arrivals</h2>
              </div>
              <Link to="/shop?sort=newest" className="text-link">
                Browse new arrivals <Icons.ArrowUpRight size={16} />
              </Link>
            </Reveal>

            <div className="product-grid four-col">
              {newArrivalsQuery.items.map((product, index) => (
                <ProductCard key={product._id} product={product} index={index} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* SERVICE & WARRANTY PROOF */}
      <section className="section stats-section">
        <div className="container">
          <div className="bento-grid">
            <Reveal className="bento-card wide">
              <div>
                <span className="eyebrow"><Icons.Award size={13} /> Authorized Dealer</span>
                <h3>Sourced directly from global hardware brands</h3>
                <p>Every smartphone, laptop, and component ships sealed from authorized Apple, Dell, HP, Samsung, Anker, Sony, and NVIDIA channels.</p>
              </div>
              <div className="stack-pills">
                <span>Apple</span>
                <span>Dell</span>
                <span>HP</span>
                <span>Samsung</span>
                <span>Anker</span>
                <span>Sony</span>
                <span>NVIDIA</span>
              </div>
            </Reveal>

            <Reveal className="bento-card" delay={0.08}>
              <Icons.Truck size={26} className="bento-icon" />
              <h3>Express Saudi delivery</h3>
              <p>Same-day courier in Riyadh and next-day delivery to Jeddah, Dammam, Khobar, and across the Kingdom.</p>
              <span className="bento-index">01</span>
            </Reveal>

            <Reveal className="bento-card" delay={0.12}>
              <Icons.ShieldCheck size={26} className="bento-icon" />
              <h3>Local warranty support</h3>
              <p>Up to 2 years official warranty with direct local assistance and 7-day unopened returns.</p>
              <span className="bento-index">02</span>
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  );
}
