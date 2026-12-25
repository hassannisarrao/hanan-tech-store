import { useCallback, useEffect, useRef, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import * as Icons from 'lucide-react';
import {
  CATEGORIES,
  ORDER_STATUSES,
  PRODUCT_ART_VALUES,
  TONES,
  TONE_VALUES
} from '../../shared/catalog.js';
import { adminApi, authApi, inquiriesApi, ordersApi, productsApi } from '../lib/api.js';
import { getStoredStories, saveStories } from '../lib/stories.js';
import { useToast } from '../context/ToastContext.jsx';
import ProductVisual from '../components/ProductVisual.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { EmptyState, Spinner } from '../components/Loader.jsx';
import { formatDate, formatPrice, titleCase } from '../lib/format.js';

const TOKEN_KEY = 'hanan-admin-token';

function readStoredToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

function writeStoredToken(value) {
  try {
    if (value) localStorage.setItem(TOKEN_KEY, value);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {}
}

const EMPTY_FORM = {
  name: '',
  brand: '',
  category: 'smartphones',
  image: '',
  price: '',
  oldPrice: '',
  stock: '',
  shortDescription: '',
  description: '',
  tags: '',
  specsText: '',
  art: 'phone',
  colorway: 'aurora',
  badge: '',
  featured: false,
  isNewArrival: false,
  warranty: '1 year warranty',
  variants: []
};

function icon(iconName, fallback = 'Package') {
  return Icons[iconName] || Icons[fallback] || Icons.Package;
}

function DynamicIcon({ name, fallback = 'Package', ...props }) {
  const Component = icon(name, fallback);
  return <Component {...props} />;
}

function specsToText(specs = []) {
  return specs.map((spec) => `${spec.label}: ${spec.value}`).join('\n');
}

function productToForm(product) {
  return {
    name: product.name || '',
    brand: product.brand || '',
    category: product.category || 'smartphones',
    image: product.image || '',
    price: String(product.price ?? ''),
    oldPrice: product.oldPrice ? String(product.oldPrice) : '',
    stock: String(product.stock ?? ''),
    shortDescription: product.shortDescription || '',
    description: product.description || '',
    tags: (product.tags || []).join(', '),
    specsText: specsToText(product.specs),
    art: product.art || 'box',
    colorway: product.colorway || 'aurora',
    badge: product.badge || '',
    featured: Boolean(product.featured),
    isNewArrival: Boolean(product.isNewArrival),
    warranty: product.warranty || '1 year warranty',
    variants: Array.isArray(product.variants) ? product.variants : []
  };
}

function formToPayload(form) {
  const specs = form.specsText
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const separator = line.indexOf(':');
      if (separator === -1) return { label: 'Detail', value: line };
      return {
        label: line.slice(0, separator).trim() || 'Detail',
        value: line.slice(separator + 1).trim() || '—'
      };
    });

  return {
    name: form.name.trim(),
    brand: form.brand.trim(),
    category: form.category,
    image: form.image.trim() || null,
    price: Number(form.price),
    oldPrice: form.oldPrice ? Number(form.oldPrice) : null,
    stock: Number(form.stock),
    shortDescription: form.shortDescription.trim(),
    description: form.description.trim(),
    tags: form.tags.split(',').map((tag) => tag.trim()).filter(Boolean),
    specs,
    art: form.art,
    colorway: form.colorway,
    badge: form.badge.trim() || null,
    featured: form.featured,
    isNewArrival: form.isNewArrival,
    warranty: form.warranty.trim() || '1 year warranty',
    variants: form.variants.map((v) => ({
      name: v.name.trim() || 'Option',
      color: v.color?.trim() || '',
      size: v.size?.trim() || '',
      price: v.price === '' || v.price == null ? Number(form.price || 0) : Number(v.price),
      stock: v.stock === '' || v.stock == null ? Number(form.stock || 0) : Number(v.stock),
      image: v.image?.trim() || form.image?.trim() || null
    }))
  };
}

function AdminLogin({ form, onChange, onSubmit, loading, error }) {
  const [showPassword, setShowPassword] = useState(false);
  const SparkleIcon = icon('Sparkles');
  const ArrowIcon = icon('ArrowRight');
  const LoaderIcon = icon('Loader2');
  const AlertIcon = icon('AlertCircle');
  const EyeIcon = icon(showPassword ? 'EyeOff' : 'Eye');

  return (
    <section className="admin-login-layout">
      <div className="login-card-compact">
        <div className="login-header">
          <div className="store-badge"><SparkleIcon size={15} /> HANAN CONTROL</div>
          <h1>Admin Panel Login</h1>
          <p>Enter your admin email and password to manage products, orders, and messages.</p>
        </div>

        <form onSubmit={onSubmit} className="login-form-compact">
          {error && (
            <div className="admin-login-error" role="alert">
              <AlertIcon size={16} />
              <span>{error}</span>
            </div>
          )}

          <label className="form-field">
            <span>Email Address</span>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={onChange}
              required
              autoComplete="username"
              placeholder="owner@hanan.sa"
            />
          </label>
          <label className="form-field">
            <span>Password</span>
            <div className="password-input-wrap">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={form.password}
                onChange={onChange}
                required
                autoComplete="current-password"
                placeholder="••••••••"
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                <EyeIcon size={17} />
              </button>
            </div>
          </label>
          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? <><LoaderIcon className="spin" size={16} /> Signing in...</> : <>Sign in to Admin Panel <ArrowIcon size={16} /></>}
          </button>
        </form>

        <div className="login-footer">
          <Link to="/" className="text-link centered">← Back to Storefront</Link>
        </div>
      </div>
    </section>
  );
}

function StatCard({ iconName, label, value, hint, tone = 'cyan' }) {
  const Icon = icon(iconName);
  return (
    <div className={`compact-stat-card tone-${tone}`}>
      <div className="stat-icon-square">
        <Icon size={20} />
      </div>
      <div className="stat-body">
        <small className="stat-label">{label}</small>
        <strong className="stat-val">{value}</strong>
        <span className="stat-hint">{hint}</span>
      </div>
    </div>
  );
}

function ProductFormModal({ form, setForm, editing, onChange, onSubmit, onClose, saving, toast }) {
  const CloseIcon = icon('X');
  const SaveIcon = icon('Check');
  const LoaderIcon = icon('Loader2');
  const PlusIcon = icon('Plus');
  const TrashIcon = icon('Trash2');
  const [modalTab, setModalTab] = useState('form');

  function handleFileUpload(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast?.error('Please select a valid image file (PNG, JPG, WebP).');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast?.error('Please choose an image smaller than 2MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      setForm((prev) => ({ ...prev, image: e.target.result }));
    };
    reader.readAsDataURL(file);
  }

  function addVariant() {
    setForm((prev) => ({
      ...prev,
      variants: [
        ...prev.variants,
        {
          name: `Variant ${prev.variants.length + 1}`,
          color: 'Black',
          size: '256GB',
          price: prev.price || '3999',
          stock: '10',
          image: prev.image || ''
        }
      ]
    }));
  }

  function removeVariant(index) {
    setForm((prev) => ({
      ...prev,
      variants: prev.variants.filter((_, i) => i !== index)
    }));
  }

  function handleVariantChange(index, field, value) {
    setForm((prev) => {
      const updated = [...prev.variants];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, variants: updated };
    });
  }

  // Preview object for real-time storefront card preview
  const previewProduct = {
    _id: 'preview-1',
    name: form.name || 'Product Title',
    brand: form.brand || 'Brand',
    category: form.category || 'smartphones',
    image: form.image,
    price: Number(form.price || 2999),
    oldPrice: form.oldPrice ? Number(form.oldPrice) : null,
    stock: Number(form.stock || 10),
    shortDescription: form.shortDescription || 'Short tagline overview...',
    badge: form.badge || (form.isNewArrival ? 'New' : null),
    art: form.art || 'phone',
    colorway: form.colorway || 'aurora'
  };

  return (
    <div className="fullscreen-modal-overlay" onClick={onClose}>
      <motion.form
        className="spacious-modal-card"
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        transition={{ type: 'spring', stiffness: 300, damping: 25 }}
        onClick={(e) => e.stopPropagation()}
        onSubmit={onSubmit}
      >
        <header className="modal-header-luxury">
          <div>
            <span className="modal-badge">{editing ? 'Edit Existing Item' : 'New Catalog Entry'}</span>
            <h2>{editing ? 'Edit Product & Variants' : 'Add New Product to Store'}</h2>
          </div>

          <div className="modal-top-tabs">
            <button
              type="button"
              className={`modal-tab-btn ${modalTab === 'form' ? 'active' : ''}`}
              onClick={() => setModalTab('form')}
            >
              <DynamicIcon name="FileText" size={15} /> Product Details
            </button>
            <button
              type="button"
              className={`modal-tab-btn ${modalTab === 'preview' ? 'active' : ''}`}
              onClick={() => setModalTab('preview')}
            >
              <DynamicIcon name="Eye" size={15} /> Live Preview
            </button>
            <button type="button" className="close-modal-circle" onClick={onClose}><CloseIcon size={20} /></button>
          </div>
        </header>

        {modalTab === 'form' ? (
          <div className="modal-scroll-body">
            {/* PRODUCT PHOTO & GALLERY UPLOAD SECTION */}
            <div className="form-section-box">
              <div className="section-title-tag">Product Photo (Upload or Image URL)</div>
              <div className="image-choice-grid">
                <div className="choice-col">
                  <label className="upload-btn-label">
                    <span>Upload Photo from Device</span>
                    <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden-file-input" />
                    <div className="upload-trigger-box">
                      <DynamicIcon name="UploadCloud" size={20} />
                      <span>Choose image file (max 2MB)</span>
                    </div>
                  </label>

                  <div className="or-divider">OR</div>

                  <label>
                    <span>Paste Image Web URL</span>
                    <input
                      name="image"
                      value={form.image}
                      onChange={onChange}
                      placeholder="https://images.unsplash.com/photo-..."
                    />
                  </label>
                </div>

                <div className="image-preview-card">
                  {form.image ? (
                    <div className="img-container">
                      <img src={form.image} alt="Preview" onError={(e) => { e.target.style.display = 'none'; }} />
                      <button type="button" className="clear-img-btn" onClick={() => setForm((p) => ({ ...p, image: '' }))}>
                        Remove Photo
                      </button>
                    </div>
                  ) : (
                    <div className="no-image-placeholder">
                      <DynamicIcon name="Image" size={28} />
                      <span>Live Image Preview</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* BASIC DETAILS */}
            <div className="form-section-box">
              <div className="section-title-tag">📌 Basic Product Info</div>
              <div className="modal-grid-2">
                <label><span>Product Name *</span><input name="name" value={form.name} onChange={onChange} required placeholder="e.g. iPhone 15 Pro Max 256GB" /></label>
                <label><span>Brand / Manufacturer *</span><input name="brand" value={form.brand} onChange={onChange} required placeholder="e.g. Apple, Dell, HP, Samsung" /></label>
                <label><span>Category *</span>
                  <select name="category" value={form.category} onChange={onChange}>
                    {CATEGORIES.map((cat) => <option key={cat.id} value={cat.id}>{cat.label}</option>)}
                  </select>
                </label>
                <label><span>3D Visual Fallback</span>
                  <select name="art" value={form.art} onChange={onChange}>
                    {PRODUCT_ART_VALUES.map((art) => <option key={art} value={art}>{titleCase(art)}</option>)}
                  </select>
                </label>
              </div>
            </div>

            {/* COLOR & SIZE VARIANTS MANAGER (SHOPIFY STYLE) */}
            <div className="form-section-box">
              <div className="flex-between-title">
                <div className="section-title-tag">🎨 Color & Size Variants (Different Prices & Photos)</div>
                <button type="button" className="btn btn-ghost btn-sm" onClick={addVariant}>
                  <PlusIcon size={15} /> Add Variant Option
                </button>
              </div>

              {form.variants.length === 0 ? (
                <div className="empty-variants-note">
                  <p>No extra variants added yet. Click <strong>+ Add Variant Option</strong> if this item has multiple colors (e.g., Titanium Black, Natural Gold) or different sizes/storages (e.g. 256GB, 512GB) with different prices or photos.</p>
                </div>
              ) : (
                <div className="variants-editor-list">
                  {form.variants.map((variant, index) => (
                    <div key={index} className="variant-editor-card">
                      <div className="variant-card-head">
                        <strong>Variant #{index + 1}</strong>
                        <button type="button" className="danger-text-btn" onClick={() => removeVariant(index)}>
                          <TrashIcon size={15} /> Delete
                        </button>
                      </div>

                      <div className="variant-fields-grid">
                        <label>
                          <span>Option Title / Name *</span>
                          <input
                            value={variant.name}
                            onChange={(e) => handleVariantChange(index, 'name', e.target.value)}
                            placeholder="e.g. Titanium Black 256GB"
                          />
                        </label>
                        <label>
                          <span>Color Name / Hex</span>
                          <input
                            value={variant.color}
                            onChange={(e) => handleVariantChange(index, 'color', e.target.value)}
                            placeholder="e.g. Black / #111"
                          />
                        </label>
                        <label>
                          <span>Size / Storage</span>
                          <input
                            value={variant.size}
                            onChange={(e) => handleVariantChange(index, 'size', e.target.value)}
                            placeholder="e.g. 256GB / 512GB"
                          />
                        </label>
                        <label>
                          <span>Price for this Variant (SAR) *</span>
                          <input
                            type="number"
                            min="1"
                            value={variant.price}
                            onChange={(e) => handleVariantChange(index, 'price', e.target.value)}
                            placeholder="3999"
                          />
                        </label>
                        <label>
                          <span>Variant Stock *</span>
                          <input
                            type="number"
                            min="0"
                            value={variant.stock ?? 0}
                            onChange={(e) => handleVariantChange(index, 'stock', e.target.value)}
                            placeholder="10"
                          />
                        </label>
                        <label className="full">
                          <span>Variant Photo Image URL</span>
                          <input
                            value={variant.image || ''}
                            onChange={(e) => handleVariantChange(index, 'image', e.target.value)}
                            placeholder="Variant photo link..."
                          />
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* PRICING & INVENTORY */}
            <div className="form-section-box">
              <div className="section-title-tag">Base Pricing & Inventory</div>
              <div className="modal-grid-2">
                <label><span>Base Selling Price (SAR) *</span><input type="number" name="price" min="1" value={form.price} onChange={onChange} required placeholder="e.g. 4299" /></label>
                <label><span>Original Price before Discount (SAR)</span><input type="number" name="oldPrice" min="1" value={form.oldPrice} onChange={onChange} placeholder="e.g. 4899" /></label>
                <label><span>Stock Available *</span><input type="number" name="stock" min="0" value={form.stock} onChange={onChange} required placeholder="10" /></label>
                <label><span>Color Accent Theme</span>
                  <select name="colorway" value={form.colorway} onChange={onChange}>
                    {TONE_VALUES.map((tone) => <option key={tone} value={tone}>{titleCase(tone)}</option>)}
                  </select>
                </label>
              </div>
            </div>

            {/* DESCRIPTIONS & SPECS */}
            <div className="form-section-box">
              <div className="section-title-tag">Descriptions & Technical Specs</div>
              <div className="modal-grid-1">
                <label><span>Short Tagline / Summary *</span><input name="shortDescription" value={form.shortDescription} onChange={onChange} required placeholder="e.g. A17 Pro chip, Titanium design, 48MP main camera" /></label>
                <label><span>Full Overview Description *</span><textarea name="description" value={form.description} onChange={onChange} required rows="3" placeholder="Full product overview for buyers..." /></label>
                <label><span>Specifications (Format: Label: Value)</span><textarea name="specsText" value={form.specsText} onChange={onChange} rows="3" placeholder={'Display: 6.7-inch OLED\nRAM: 8GB\nStorage: 256GB'} /></label>
                <label><span>Special Badge Tag</span><input name="badge" value={form.badge} onChange={onChange} placeholder="e.g. Best Seller / 15% OFF" /></label>
              </div>
            </div>

            {/* CHECKBOXES */}
            <div className="form-section-box">
              <div className="checkbox-flex-row">
                <label className="checkbox-item"><input type="checkbox" name="featured" checked={form.featured} onChange={onChange} /> <span>Show on Home Page (Featured)</span></label>
                <label className="checkbox-item"><input type="checkbox" name="isNewArrival" checked={form.isNewArrival} onChange={onChange} /> <span>Mark as New Arrival</span></label>
              </div>
            </div>
          </div>
        ) : (
          <div className="modal-scroll-body preview-mode-container">
            <div className="preview-heading">
              <h3>Storefront Card Preview</h3>
              <p>This is live real-time preview of how your product will appear to customers on the Hanan Store storefront.</p>
            </div>

            <div className="preview-card-wrapper">
              <ProductCard product={previewProduct} index={0} />
            </div>
          </div>
        )}

        <footer className="modal-footer-luxury">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? <><LoaderIcon className="spin" size={16} /> Saving...</> : <><SaveIcon size={16} /> {editing ? 'Save Product' : 'Publish Product'}</>}
          </button>
        </footer>
      </motion.form>
    </div>
  );
}

export default function Admin() {
  const initialToken = readStoredToken();
  const [token, setToken] = useState(initialToken);
  const [checkingSession, setCheckingSession] = useState(Boolean(initialToken));
  const [admin, setAdmin] = useState(null);
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [stories, setStoriesState] = useState(() => getStoredStories());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const skipBootVerifyRef = useRef(false);
  const toast = useToast();

  const [productSearch, setProductSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [stockFilter, setStockFilter] = useState('all');

  const [orderSearch, setOrderSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const logout = useCallback(() => {
    writeStoredToken('');
    setToken('');
    setAdmin(null);
    setCheckingSession(false);
    setStats(null);
    setRecentOrders([]);
    setProducts([]);
    setOrders([]);
    setInquiries([]);
    setShowForm(false);
  }, []);

  const loadData = useCallback(async (authToken) => {
    setLoading(true);
    setError('');
    try {
      const [statsResponse, productsResponse, ordersResponse, inquiriesResponse] = await Promise.all([
        adminApi.stats(authToken),
        productsApi.list({ limit: 100, sort: 'newest' }, { token: authToken }),
        ordersApi.list({ limit: 100 }, { token: authToken }),
        inquiriesApi.list(authToken)
      ]);
      setStats(statsResponse.stats);
      setRecentOrders(statsResponse.recentOrders || []);
      setProducts(productsResponse.items || []);
      setOrders(ordersResponse.items || []);
      setInquiries(inquiriesResponse.items || []);
    } catch (requestError) {
      if (requestError.status === 401) {
        setLoginError('Session expired. Please sign in again.');
        logout();
      } else {
        setError(requestError.message);
      }
    } finally {
      setLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    let cancelled = false;

    async function boot() {
      if (!token) {
        setCheckingSession(false);
        return;
      }
      if (skipBootVerifyRef.current) {
        skipBootVerifyRef.current = false;
        await loadData(token);
        return;
      }
      setCheckingSession(true);
      try {
        const session = await authApi.me(token);
        if (cancelled) return;
        setAdmin(session.admin);
        await loadData(token);
      } catch (sessionError) {
        if (cancelled) return;
        if (sessionError.status === 401) {
          setLoginError('Your admin session expired. Please sign in again.');
          logout();
        } else {
          setLoginError(sessionError.message || 'Unable to connect to the server. Please try again.');
          setCheckingSession(false);
        }
      } finally {
        if (!cancelled) setCheckingSession(false);
      }
    }

    boot();
    return () => { cancelled = true; };
  }, [token, loadData, logout]);

  function handleLoginChange(event) {
    const { name, value } = event.target;
    setLoginError('');
    setLoginForm((current) => ({ ...current, [name]: value }));
  }

  async function handleLogin(event) {
    event.preventDefault();
    setLoginLoading(true);
    setLoginError('');
    try {
      const response = await authApi.login({
        email: loginForm.email.trim(),
        password: loginForm.password
      });
      writeStoredToken(response.token);
      skipBootVerifyRef.current = true;
      setAdmin(response.admin);
      setToken(response.token);
      setCheckingSession(false);
      toast.success(`Welcome, ${response.admin.name}`);
    } catch (err) {
      const message = err.message || 'Invalid email or password';
      setLoginError(message);
      toast.error(message);
    } finally {
      setLoginLoading(false);
    }
  }

  function handleFormChange(event) {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }));
  }

  function openCreate() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
  }

  function openEdit(product) {
    setEditing(product);
    setForm(productToForm(product));
    setShowForm(true);
  }

  async function handleSave(event) {
    event.preventDefault();
    setSaving(true);
    try {
      const payload = formToPayload(form);
      if (editing) await productsApi.update(editing._id, payload, token);
      else await productsApi.create(payload, token);
      toast.success(editing ? 'Product updated' : 'Product published');
      setShowForm(false);
      setEditing(null);
      setForm(EMPTY_FORM);
      await loadData(token);
    } catch (saveError) {
      toast.error(saveError.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(product) {
    if (confirmDeleteId !== product._id) {
      setConfirmDeleteId(product._id);
      return;
    }
    setConfirmDeleteId(null);
    try {
      await productsApi.remove(product._id, token);
      toast.success('Product deleted');
      await loadData(token);
    } catch (deleteError) {
      toast.error(deleteError.message);
    }
  }

  async function handleStatusChange(order, status) {
    try {
      await ordersApi.updateStatus(order._id, status, token);
      setOrders((current) => current.map((item) => (item._id === order._id ? { ...item, status } : item)));
      toast.success(`Order ${order.orderNumber} updated`);
      await loadData(token);
    } catch (statusError) {
      toast.error(statusError.message);
    }
  }

  async function handleDeleteInquiry(inquiry) {
    try {
      await inquiriesApi.remove(inquiry._id, token);
      setInquiries((current) => current.filter((item) => item._id !== inquiry._id));
      toast.success('Message removed');
    } catch (deleteError) {
      toast.error(deleteError.message);
    }
  }

  function handleStoryFieldChange(id, field, value) {
    const updated = stories.map((s) => (s.id === id ? { ...s, [field]: value } : s));
    setStoriesState(updated);
    saveStories(updated);
  }

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchQuery = !productSearch || p.name.toLowerCase().includes(productSearch.toLowerCase()) || p.brand.toLowerCase().includes(productSearch.toLowerCase());
      const matchCat = categoryFilter === 'all' || p.category === categoryFilter;
      let matchStock = true;
      if (stockFilter === 'low') matchStock = p.stock <= 5 && p.stock > 0;
      else if (stockFilter === 'out') matchStock = p.stock === 0;
      else if (stockFilter === 'in') matchStock = p.stock > 0;
      return matchQuery && matchCat && matchStock;
    });
  }, [products, productSearch, categoryFilter, stockFilter]);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const q = orderSearch.toLowerCase();
      const matchQuery = !q || o.orderNumber.toLowerCase().includes(q) || o.customer?.name?.toLowerCase().includes(q) || o.customer?.email?.toLowerCase().includes(q);
      const matchStatus = statusFilter === 'all' || o.status === statusFilter;
      return matchQuery && matchStatus;
    });
  }, [orders, orderSearch, statusFilter]);

  if (checkingSession) {
    return <div className="admin-loading-screen"><Spinner label="Opening Admin Panel..." /></div>;
  }

  if (!token || !admin) {
    return (
      <AdminLogin
        form={loginForm}
        onChange={handleLoginChange}
        onSubmit={handleLogin}
        loading={loginLoading}
        error={loginError}
      />
    );
  }

  const navItems = [
    { id: 'overview', label: 'Dashboard', icon: 'LayoutDashboard' },
    { id: 'products', label: 'Products', count: products.length, icon: 'Package' },
    { id: 'orders', label: 'Orders', count: stats?.pendingOrders ? `${stats.pendingOrders} pending` : orders.length, icon: 'ShoppingBag' },
    { id: 'stories', label: 'Stories & Banners', icon: 'Sparkles' },
    { id: 'inquiries', label: 'Messages', count: inquiries.length, icon: 'Mail' }
  ];

  return (
    <div className="compact-admin-wrapper">
      {/* SIDEBAR */}
      <aside className="compact-sidebar">
        <div className="brand-header">
          <div className="brand-logo-ic"><DynamicIcon name="Sparkles" size={18} /></div>
          <div>
            <strong>HANAN ADMIN</strong>
            <small>Store Hub</small>
          </div>
        </div>

        <nav className="compact-nav">
          {navItems.map((item) => {
            const ItemIcon = icon(item.icon);
            return (
              <button
                key={item.id}
                type="button"
                className={`compact-nav-item ${activeTab === item.id ? 'active' : ''}`}
                onClick={() => setActiveTab(item.id)}
              >
                <ItemIcon size={17} />
                <span>{item.label}</span>
                {item.count !== undefined && <span className="compact-badge">{item.count}</span>}
              </button>
            );
          })}
        </nav>

        <div className="compact-user-footer">
          <div className="u-avatar">{(admin?.name || 'Owner').charAt(0)}</div>
          <div className="u-meta">
            <strong>{admin?.name || 'Hanan Owner'}</strong>
            <small>{admin?.email || 'owner@hanan.sa'}</small>
          </div>
          <button type="button" className="u-logout" onClick={logout} title="Logout">
            <DynamicIcon name="LogOut" size={16} />
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="compact-main-body">
        {/* HEADER BAR */}
        <header className="compact-topbar">
          <div>
            <h1>{titleCase(activeTab)}</h1>
            <p className="sub-title">Live catalog and sales overview for Hanan Tech Store</p>
          </div>

          <div className="topbar-btns">
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => loadData(token)}
              disabled={loading}
              title="Refresh dashboard data"
            >
              <DynamicIcon name="RefreshCw" size={14} className={loading ? 'spin' : ''} /> Refresh
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={openCreate}>
              <DynamicIcon name="Plus" size={16} /> Add Product
            </button>
            <Link to="/shop" className="btn btn-ghost btn-sm">
              Storefront <DynamicIcon name="ArrowUpRight" size={14} />
            </Link>
          </div>
        </header>

        {error && <div className="compact-error-bar"><DynamicIcon name="AlertCircle" size={16} /> {error}</div>}

        {/* TAB PANELS */}
        <div className="compact-tab-container">
          {activeTab === 'overview' && (
            <div className="overview-compact-grid">
              <div className="stat-cards-row">
                <StatCard iconName="Wallet" label="Sales Revenue" value={formatPrice(stats?.revenue || 0)} hint="Fulfilled order totals" tone="cyan" />
                <StatCard iconName="ShoppingBag" label="Total Orders" value={stats?.totalOrders ?? 0} hint={`${stats?.pendingOrders ?? 0} awaiting dispatch`} tone="mint" />
                <StatCard iconName="Package" label="Live Products" value={stats?.totalProducts ?? 0} hint="Catalog inventory" tone="violet" />
                <StatCard iconName="AlertTriangle" label="Low Stock Items" value={stats?.lowStock ?? 0} hint="Items with ≤5 units" tone="amber" />
              </div>

              <div className="two-column-layout">
                <div className="compact-card">
                  <div className="card-top-head">
                    <h2>Recent Orders</h2>
                    <button type="button" className="text-link" onClick={() => setActiveTab('orders')}>All Orders →</button>
                  </div>
                  {recentOrders.length === 0 ? (
                    <p className="compact-empty">No recent orders yet.</p>
                  ) : (
                    <div className="compact-orders-list">
                      {recentOrders.map((order) => (
                        <div key={order._id} className="order-row-compact">
                          <div>
                            <strong className="order-num">{order.orderNumber}</strong>
                            <span>{order.customer.name} · {formatDate(order.createdAt)}</span>
                          </div>
                          <div className="order-right-cell">
                            <strong>{formatPrice(order.total)}</strong>
                            <span className={`pill-badge ${order.status}`}>{titleCase(order.status)}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="compact-card">
                  <div className="card-top-head">
                    <h2>Order Pipeline</h2>
                    <span>Live counts</span>
                  </div>
                  <div className="pipeline-compact-list">
                    {ORDER_STATUSES.map((st) => (
                      <div key={st} className="pipeline-bar-item">
                        <span className="st-lbl">{titleCase(st)}</span>
                        <div className="st-track-sm">
                          <div
                            className="st-fill-sm"
                            style={{ width: `${Math.min(100, ((stats?.ordersByStatus?.[st] || 0) / Math.max(1, stats?.totalOrders || 1)) * 100)}%` }}
                          />
                        </div>
                        <strong className="st-num">{stats?.ordersByStatus?.[st] || 0}</strong>
                      </div>
                    ))}
                  </div>
                  <div className="inventory-banner-compact">
                    <DynamicIcon name="Boxes" size={16} /> Total Catalog Value: <strong>{formatPrice(stats?.inventoryValue || 0)}</strong>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'products' && (
            <div className="compact-card">
              <div className="card-top-head split">
                <div>
                  <h2>Product Inventory</h2>
                  <span className="sub-title">Search, filter, edit or delete items</span>
                </div>
                <button type="button" className="btn btn-primary btn-sm" onClick={openCreate}>
                  <DynamicIcon name="Plus" size={15} /> Add Item
                </button>
              </div>

              {/* SEARCH & FILTERS */}
              <div className="compact-toolbar">
                <div className="search-box-sm">
                  <DynamicIcon name="Search" size={16} className="s-ic" />
                  <input
                    type="text"
                    placeholder="Search by name or brand..."
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                  />
                  {productSearch && <button type="button" onClick={() => setProductSearch('')}>✕</button>}
                </div>

                <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
                  <option value="all">All Categories</option>
                  {CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>{c.label}</option>
                  ))}
                </select>

                <select value={stockFilter} onChange={(e) => setStockFilter(e.target.value)}>
                  <option value="all">All Stock Statuses</option>
                  <option value="in">In Stock (&gt;0)</option>
                  <option value="low">Low Stock (≤5)</option>
                  <option value="out">Out of Stock (0)</option>
                </select>
              </div>

              {filteredProducts.length === 0 ? (
                <EmptyState icon={icon('Package')} title="No products found" description="Adjust search or add a new product." />
              ) : (
                <div className="compact-table-wrap">
                  <table className="compact-table">
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Category</th>
                        <th>Price (SAR)</th>
                        <th>Stock</th>
                        <th>Flags</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredProducts.map((product) => (
                        <tr key={product._id}>
                          <td>
                            <div className="product-cell-sm">
                              <ProductVisual product={product} compact />
                              <div>
                                <strong>{product.name}</strong>
                                <small>{product.brand}</small>
                              </div>
                            </div>
                          </td>
                          <td><span className="chip-category">{titleCase(product.category)}</span></td>
                          <td>
                            <strong>{formatPrice(product.price)}</strong>
                            {product.oldPrice && <small className="old-price">{formatPrice(product.oldPrice)}</small>}
                          </td>
                          <td>
                            <span className={`stock-badge-sm ${product.stock === 0 ? 'out' : product.stock <= 5 ? 'low' : 'good'}`}>
                              {product.stock === 0 ? 'Out of stock' : `${product.stock} left`}
                            </span>
                          </td>
                          <td>
                            <div className="flags-row">
                              {product.featured && <span className="flag-tag feat">Featured</span>}
                              {product.isNewArrival && <span className="flag-tag new">New</span>}
                              {product.badge && <span className="flag-tag promo">{product.badge}</span>}
                            </div>
                          </td>
                          <td>
                            <div className="table-actions-sm">
                              <button type="button" className="btn-act edit" onClick={() => openEdit(product)}>Edit</button>
                              <button
                                type="button"
                                className="btn-act del"
                                onClick={() => handleDelete(product)}
                                onBlur={() => {
                                  if (confirmDeleteId === product._id) setConfirmDeleteId(null);
                                }}
                              >
                                {confirmDeleteId === product._id ? 'Confirm?' : 'Delete'}
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="compact-card">
              <div className="card-top-head">
                <h2>Orders</h2>
                <span className="sub-title">View and update customer purchases</span>
              </div>

              <div className="compact-toolbar">
                <div className="search-box-sm">
                  <DynamicIcon name="Search" size={16} className="s-ic" />
                  <input
                    type="text"
                    placeholder="Search order #, customer name..."
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                  />
                  {orderSearch && <button type="button" onClick={() => setOrderSearch('')}>✕</button>}
                </div>

                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                  <option value="all">All Order Statuses</option>
                  {ORDER_STATUSES.map((s) => (
                    <option key={s} value={s}>{titleCase(s)}</option>
                  ))}
                </select>
              </div>

              {filteredOrders.length === 0 ? (
                <EmptyState icon={icon('ShoppingBag')} title="No orders found" description="When customers place orders, they will show up here." />
              ) : (
                <div className="compact-table-wrap">
                  <table className="compact-table">
                    <thead>
                      <tr>
                        <th>Order #</th>
                        <th>Customer</th>
                        <th>Items</th>
                        <th>Total</th>
                        <th>Status</th>
                        <th>Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredOrders.map((order) => (
                        <tr key={order._id}>
                          <td><strong className="order-tag">{order.orderNumber}</strong></td>
                          <td>
                            <div className="cust-meta">
                              <strong>{order.customer?.name}</strong>
                              <small>{order.customer?.email}</small>
                              <small>{order.customer?.phone || 'No phone'}</small>
                            </div>
                          </td>
                          <td>{order.items.reduce((acc, item) => acc + item.quantity, 0)} items</td>
                          <td>
                            <strong className="text-cyan">{formatPrice(order.total)}</strong>
                            {order.paymentStatus && (
                              <small style={{ display: 'block', color: order.paymentStatus === 'paid' ? 'var(--mint)' : 'var(--muted)' }}>
                                {titleCase(order.paymentMethod || 'cod')} · {titleCase(order.paymentStatus)}
                              </small>
                            )}
                          </td>
                          <td>
                            <select
                              className={`status-select-sm ${order.status}`}
                              value={order.status}
                              onChange={(e) => handleStatusChange(order, e.target.value)}
                            >
                              {ORDER_STATUSES.map((st) => (
                                <option key={st} value={st}>{titleCase(st)}</option>
                              ))}
                            </select>
                          </td>
                          <td>{formatDate(order.createdAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'stories' && (
            <div className="compact-card">
              <div className="card-top-head">
                <h2>Category Stories & Deal Banners</h2>
                <span className="sub-title">Customize WhatsApp/Insta style status images and discounts</span>
              </div>

              <div className="stories-compact-grid">
                {stories.map((story) => (
                  <div key={story.id} className="story-item-box">
                    <div className="story-top-row">
                      <div className="story-thumb-sm" style={{ backgroundImage: `url(${story.image})` }} />
                      <div>
                        <strong>{story.label}</strong>
                        <small>ID: {story.id}</small>
                      </div>
                    </div>

                    <div className="story-fields-sm">
                      <label>
                        <span>Image URL</span>
                        <input value={story.image} onChange={(e) => handleStoryFieldChange(story.id, 'image', e.target.value)} />
                      </label>
                      <label>
                        <span>Discount Tag</span>
                        <input value={story.discount} onChange={(e) => handleStoryFieldChange(story.id, 'discount', e.target.value)} />
                      </label>
                      <label>
                        <span>Banner Title</span>
                        <input value={story.title} onChange={(e) => handleStoryFieldChange(story.id, 'title', e.target.value)} />
                      </label>
                      <label>
                        <span>Subtitle Details</span>
                        <textarea value={story.subtitle} rows="2" onChange={(e) => handleStoryFieldChange(story.id, 'subtitle', e.target.value)} />
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'inquiries' && (
            <div className="compact-card">
              <div className="card-top-head">
                <h2>Messages & Subscribers</h2>
                <span className="sub-title">Contact messages from visitors</span>
              </div>

              {inquiries.length === 0 ? (
                <EmptyState icon={icon('Mail')} title="No messages yet" description="Customer messages will appear here." />
              ) : (
                <div className="inquiries-compact-grid">
                  {inquiries.map((inq) => (
                    <div key={inq._id} className="inquiry-card-sm">
                      <div className="inq-head">
                        <span className="pill-type">{titleCase(inq.type)}</span>
                        <button type="button" onClick={() => handleDeleteInquiry(inq)} title="Delete message">✕</button>
                      </div>
                      <strong>{inq.name || 'Subscriber'}</strong>
                      <span>{inq.email}</span>
                      {inq.phone && <span>{inq.phone}</span>}
                      {inq.message && <p>{inq.message}</p>}
                      <small>{formatDate(inq.createdAt)}</small>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      <AnimatePresence>
        {showForm && (
          <ProductFormModal
            form={form}
            setForm={setForm}
            editing={editing}
            onChange={handleFormChange}
            onSubmit={handleSave}
            onClose={() => setShowForm(false)}
            saving={saving}
            toast={toast}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
