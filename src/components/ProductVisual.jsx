import * as Icons from 'lucide-react';
import { ART_ICONS, TONES } from '../../shared/catalog.js';

export default function ProductVisual({ product, compact = false, className = '' }) {
  if (product?.image) {
    return (
      <div className={`product-visual-image ${compact ? 'compact' : ''} ${className}`}>
        <img src={product.image} alt={product.name || 'Product'} className="product-real-img" loading="lazy" />
      </div>
    );
  }

  const artKey = product?.art || 'box';
  const Icon = Icons[ART_ICONS[artKey]] || Icons.Package;
  const tone = TONES[product?.colorway] || TONES.aurora;
  const brand = product?.brand || 'HANAN';
  const category = product?.category || 'tech';

  const getCategoryBadge = () => {
    if (category === 'smartphones') return '5G · OLED';
    if (category === 'laptops') return 'M4 / RTX';
    if (category === 'accessories') return '140W GaN';
    if (category === 'components') return 'PCIe 5.0';
    if (category === 'audio') return 'ANC · Hi-Res';
    if (category === 'wearables') return 'AMOLED';
    if (category === 'new-tech') return 'AI · XR';
    return 'FLAGSHIP';
  };

  return (
    <div
      className={`product-visual ${compact ? 'compact' : ''} ${className}`}
      style={{
        '--tone-a': tone.a,
        '--tone-b': tone.b,
        '--tone-c': tone.c
      }}
      aria-hidden="true"
    >
      <div className="visual-grid" />
      <div className="visual-glow-main" />
      <div className="visual-glow-secondary" />
      <div className="visual-pedestal" />

      <div className="visual-ring ring-1" />
      <div className="visual-ring ring-2" />

      <div className="visual-device-container">
        <div className="visual-glass-card">
          <div className="glass-reflection" />
          <div className="glass-icon-wrapper">
            <Icon size={compact ? 28 : 64} strokeWidth={1.35} className="visual-icon" />
          </div>
        </div>
      </div>

      {!compact && (
        <>
          <span className="visual-tech-badge">{getCategoryBadge()}</span>
          <span className="visual-brand-watermark">{brand}</span>
        </>
      )}

      <div className="visual-light-beam" />
      <span className="visual-sparkle spark-1" />
      <span className="visual-sparkle spark-2" />
      <span className="visual-sparkle spark-3" />
    </div>
  );
}
