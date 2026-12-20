import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import * as Icons from 'lucide-react';
import { CATEGORIES, COUPONS } from '../../shared/catalog.js';
import { useCategories, useProducts } from '../hooks/useCatalog.js';
import ProductVisual from '../components/ProductVisual.jsx';
import ProductCard from '../components/ProductCard.jsx';
import CategoryStories from '../components/CategoryStories.jsx';
import { ProductSkeletonGrid, EmptyState } from '../components/Loader.jsx';
import Reveal from '../components/Reveal.jsx';
import { formatPrice } from '../lib/format.js';

const tickerItems = [
  'Flagship Smartphones',
  'Dell & HP Power Laptops',
  'GaN Fast Chargers',
  'NVIDIA RTX Graphics',
  'Wi-Fi 7 Networking',
  'AI & XR Wearables',
  'Foldables & Audio',
  'Riyadh Fast Delivery'
];

const statsData = [
  { value: '100%', label: 'Genuine Products', icon: 'ShieldCheck' },
  { value: '24h', label: 'Saudi Express Ship', icon: 'Zap' },
  { value: '5,000+', label: 'Happy Customers', icon: 'Users' },
  { value: '2 Years', label: 'Brand Warranty', icon: 'Award' }
];

export default function Home() {
  const navigate = useNavigate();
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const heroY = useTransform(scrollYProgress, [0, 1], ['0%', '20%']);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0.2]);

  const featuredQuery = useProducts({ featured: true, limit: 8 });
  const newArrivalsQuery = useProducts({ isNewArrival: true, limit: 4 });
  const categoriesQuery = useCategories();

  const heroProducts = featuredQuery.items.slice(0, 2);

  return (
    <div className="home-page">
      {/* HERO SECTION WITH VIDEO PREVIEW */}
      <section className="hero" ref={heroRef}>
        <div className="hero-aurora" aria-hidden="true">
          <span className="aurora-one" />
          <span className="aurora-two" />
          <span className="aurora-three" />
        </div>
        <div className="hero-grid-lines" aria-hidden="true" />
        <div className="hero-arabic-watermark" aria-hidden="true" dir="rtl">حنان · HANAN TECH</div>

        <div className="container hero-grid">
          <motion.div className="hero-copy" style={{ y: heroY, opacity: heroOpacity }}>
            <div className="hero-badge-wrap">
              <span className="eyebrow"><Icons.Sparkles size={13} /> Official Tech Store KSA</span>
            </div>

            <h1 className="hero-title">
              Next-Gen Tech <br />
              <span className="hero-title-gradient">Engineered for You.</span>
            </h1>

            <p className="hero-lead">
              Discover flagship smartphones, Dell & HP workstations, 140W GaN chargers, and high-performance PC components with 100% genuine warranty.
            </p>

            <div className="hero-actions">
              <Link to="/shop" className="btn btn-primary btn-large">
                Explore Lineup <Icons.ArrowRight size={18} />
              </Link>
              <Link to="/shop?category=smartphones" className="btn btn-ghost btn-large">
                Smartphones <Icons.Smartphone size={18} />
              </Link>
            </div>

            <div className="hero-proof-bar">
              {statsData.slice(0, 2).map((stat) => {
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
            <div className="stage-halo" aria-hidden="true" />

            {/* VIDEO SHOWCASE BOX */}
            <div className="hero-media-box">
              <video autoPlay loop muted playsInline poster="/hero-poster.jpg">
                <source src="https://assets.mixkit.co/videos/preview/mixkit-circuit-board-with-glowing-blue-lights-41566-large.mp4" type="video/mp4" />
              </video>
              <div className="media-overlay-gradient" />
              <div className="media-caption">
                <span>Hanan Tech Studio</span>
                <span>Saudi Arabia</span>
              </div>
            </div>

            {/* FLOATING CARD 1 */}
            {heroProducts[0] && (
              <motion.div
                className="floating-card floating-card-1"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 }}
              >
                <ProductVisual product={heroProducts[0]} compact />
                <div className="floating-info">
                  <span className="floating-brand">{heroProducts[0].brand}</span>
                  <span className="floating-price">{formatPrice(heroProducts[0].price)}</span>
                </div>
              </motion.div>
            )}

            {/* FLOATING CARD 2 */}
            {heroProducts[1] && (
              <motion.div
                className="floating-card floating-card-2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 }}
              >
                <ProductVisual product={heroProducts[1]} compact />
                <div className="floating-info">
                  <span className="floating-brand">{heroProducts[1].brand}</span>
                  <span className="floating-price">{formatPrice(heroProducts[1].price)}</span>
                </div>
              </motion.div>
            )}

            <div className="floating-chip">
              <Icons.ShieldCheck size={14} /> 2 Years Official Brand Warranty
            </div>
          </div>
        </div>

        {/* MARQUEE RUNNER */}
        <div className="hero-marquee" aria-hidden="true">
          <div className="marquee-track">
            {tickerItems.concat(tickerItems).map((text, idx) => (
              <span key={`${text}-${idx}`}>
                <i className="marquee-dot" /> {text}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* WHATSAPP / INSTAGRAM / TIKTOK CATEGORY STORIES */}
      <CategoryStories onSelectCategory={(catId) => navigate(`/shop?category=${catId}`)} />

      {/* CATEGORIES GRID SECTION */}
      <section className="section category-section">
        <div className="container">
          <Reveal className="section-heading split">
            <div>
              <span className="eyebrow"><Icons.Grid2X2 size={13} /> Universes</span>
              <h2>Curated Tech Categories</h2>
            </div>
            <Link to="/shop" className="text-link">
              Browse All Categories <Icons.ArrowUpRight size={16} />
            </Link>
          </Reveal>

          <div className="category-grid">
            {CATEGORIES.map((category, index) => {
              const Icon = Icons[category.icon] || Icons.Package;
              return (
                <Reveal key={category.id} delay={index * 0.04}>
                  <Link
                    to={`/shop?category=${category.id}`}
                    className="category-card"
                    style={{ '--accent': category.accent }}
                  >
                    <div className="category-card-top">
                      <span className="category-icon"><Icon size={22} /></span>
                      <Icons.ArrowUpRight size={18} className="category-arrow" />
                    </div>
                    <span className="category-count">{category.blurb}</span>
                    <h3>{category.label}</h3>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* FEATURED PRODUCTS SECTION */}
      <section className="section featured-section">
        <div className="container">
          <Reveal className="section-heading split">
            <div>
              <span className="eyebrow"><Icons.Flame size={13} /> Trending Now</span>
              <h2>Flagship Tech Lineup</h2>
            </div>
            <Link to="/shop" className="text-link">
              View All Products <Icons.ArrowUpRight size={16} />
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

      {/* BRAND & STATS PROOF SECTION */}
      <section className="section stats-section">
        <div className="container">
          <div className="bento-grid">
            <Reveal className="bento-card wide gradient">
              <div>
                <span className="eyebrow"><Icons.Award size={13} /> Authorized Dealer</span>
                <h3>Premium Tech Directly from Global Brands</h3>
                <p>We source authentic laptops, smartphones and components directly from Dell, HP, Anker, Sony and Apple distributors.</p>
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

            <Reveal className="bento-card" delay={0.1}>
              <Icons.Truck size={28} className="bento-icon" />
              <h3>Express Saudi Delivery</h3>
              <p>Same-day or next-day shipping across Riyadh, Jeddah, Dammam and all major KSA cities.</p>
              <span className="bento-index">01</span>
            </Reveal>

            <Reveal className="bento-card" delay={0.15}>
              <Icons.ShieldCheck size={28} className="bento-icon" />
              <h3>100% Genuine Warranty</h3>
              <p>Every product includes 2 years official warranty and dedicated technical support.</p>
              <span className="bento-index">02</span>
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  );
}
