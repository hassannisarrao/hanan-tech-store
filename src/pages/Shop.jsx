import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import * as Icons from 'lucide-react';
import { CATEGORIES, CATEGORY_VALUES, SORT_OPTIONS, SORT_VALUES } from '../../shared/catalog.js';
import { useCategories, useProducts } from '../hooks/useCatalog.js';
import ProductCard from '../components/ProductCard.jsx';
import CategoryStories from '../components/CategoryStories.jsx';
import { EmptyState, ProductSkeletonGrid } from '../components/Loader.jsx';
import Reveal from '../components/Reveal.jsx';

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawCategory = searchParams.get('category') || '';
  const rawSort = searchParams.get('sort') || 'featured';
  const category = CATEGORY_VALUES.includes(rawCategory) ? rawCategory : '';
  const sort = SORT_VALUES.includes(rawSort) ? rawSort : 'featured';
  const page = Math.max(1, Number.parseInt(searchParams.get('page') || '1', 10) || 1);
  const query = searchParams.get('q') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const [draft, setDraft] = useState({ query, minPrice, maxPrice });
  const [filtersOpen, setFiltersOpen] = useState(false);

  const catalog = useProducts({ q: query, category, sort, page, limit: 12, minPrice, maxPrice });
  const categoryData = useCategories();
  const categoryItems = categoryData.items.length ? categoryData.items : CATEGORIES.map((item) => ({ ...item, count: 0 }));

  useEffect(() => {
    setDraft({ query, minPrice, maxPrice });
  }, [query, minPrice, maxPrice]);

  function updateParams(patch) {
    const next = new URLSearchParams(searchParams);
    Object.entries(patch).forEach(([key, value]) => {
      if (value === undefined || value === null || value === '') next.delete(key);
      else next.set(key, String(value));
    });
    if (!Object.prototype.hasOwnProperty.call(patch, 'page')) next.set('page', '1');
    setSearchParams(next);
  }

  function handleFilterSubmit(event) {
    event.preventDefault();
    updateParams({
      q: draft.query.trim(),
      minPrice: draft.minPrice,
      maxPrice: draft.maxPrice
    });
    setFiltersOpen(false);
  }

  function handlePageChange(nextPage) {
    updateParams({ page: nextPage });
    window.scrollTo({ top: 180, behavior: 'smooth' });
  }

  function clearAll() {
    setDraft({ query: '', minPrice: '', maxPrice: '' });
    setSearchParams({});
    setFiltersOpen(false);
  }

  const pagination = catalog.pagination || { page: 1, pages: 1, total: 0 };
  const activeCategory = CATEGORIES.find((item) => item.id === category);

  return (
    <div className="shop-page">
      <section className="page-hero compact-hero">
        <div className="container">
          <Reveal>
            <span className="eyebrow"><Icons.Sparkles size={13} /> Hanan Catalog</span>
            <h1>{activeCategory ? activeCategory.label : 'Discover Tech Lineup'}</h1>
            <p>{query ? `Search results for “${query}”` : 'Explore flagship phones, laptops, accessories, PC components, and future tech.'}</p>
          </Reveal>
        </div>
        <div className="page-hero-orb" aria-hidden="true" />
      </section>

      {/* WHATSAPP / INSTAGRAM / TIKTOK STYLE CATEGORY STORIES */}
      <CategoryStories
        activeCategory={category}
        onSelectCategory={(catId) => updateParams({ category: catId })}
      />

      <section className="section shop-section">
        <div className="container shop-layout">
          {/* FILTER SIDEBAR / MOBILE SHEET */}
          <aside className={`filters ${filtersOpen ? 'open' : ''}`}>
            <div className="filters-head">
              <h3>Filter Products</h3>
              <div className="filters-head-actions">
                <button type="button" className="clear-btn" onClick={clearAll}>Clear All</button>
                <button type="button" className="close-filters-mobile" onClick={() => setFiltersOpen(false)}>
                  <Icons.X size={18} />
                </button>
              </div>
            </div>

            <form onSubmit={handleFilterSubmit} className="filter-form">
              <label className="filter-label" htmlFor="shop-search">Search Keywords</label>
              <div className="filter-search">
                <Icons.Search size={16} />
                <input
                  id="shop-search"
                  value={draft.query}
                  onChange={(event) => setDraft((current) => ({ ...current, query: event.target.value }))}
                  placeholder="iPhone, Dell, RTX, Anker..."
                />
              </div>

              <span className="filter-label">Categories</span>
              <div className="category-filter-list">
                <button
                  type="button"
                  className={!category ? 'active' : ''}
                  onClick={() => updateParams({ category: '' })}
                >
                  All Products
                  <span>{categoryItems.reduce((total, item) => total + (item.count || 0), 0)}</span>
                </button>
                {categoryItems.map((item) => {
                  const Icon = Icons[item.icon] || Icons.Package;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={category === item.id ? 'active' : ''}
                      onClick={() => updateParams({ category: category === item.id ? '' : item.id })}
                    >
                      <Icon size={15} />
                      {item.label}
                      <span>{item.count || 0}</span>
                    </button>
                  );
                })}
              </div>

              <span className="filter-label">Price Range (SAR)</span>
              <div className="price-inputs">
                <input
                  type="number"
                  min="0"
                  value={draft.minPrice}
                  onChange={(event) => setDraft((current) => ({ ...current, minPrice: event.target.value }))}
                  placeholder="Min SAR"
                  aria-label="Minimum price"
                />
                <input
                  type="number"
                  min="0"
                  value={draft.maxPrice}
                  onChange={(event) => setDraft((current) => ({ ...current, maxPrice: event.target.value }))}
                  placeholder="Max SAR"
                  aria-label="Maximum price"
                />
              </div>

              <button type="submit" className="btn btn-outline btn-block apply-filter-btn">
                Apply Filters <Icons.SlidersHorizontal size={16} />
              </button>
            </form>
          </aside>

          <div className="shop-content">
            <div className="shop-toolbar">
              <div className="toolbar-left">
                <button
                  type="button"
                  className="mobile-filter-button"
                  onClick={() => setFiltersOpen((current) => !current)}
                >
                  <Icons.Filter size={16} />
                  <span>{filtersOpen ? 'Close Filters' : 'Filters'}</span>
                </button>
                <span className="products-count">
                  {catalog.loading ? 'Searching...' : `${pagination.total} products`}
                </span>
              </div>

              <label className="sort-control">
                <span>Sort by:</span>
                <div className="select-wrap">
                  <select value={sort} onChange={(event) => updateParams({ sort: event.target.value })}>
                    {SORT_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                  <Icons.ChevronDown size={14} className="select-arrow" />
                </div>
              </label>
            </div>

            {catalog.error && (
              <div className="inline-error">
                <Icons.AlertCircle size={18} /> {catalog.error}
              </div>
            )}

            {catalog.loading ? (
              <ProductSkeletonGrid count={8} />
            ) : catalog.items.length === 0 ? (
              <EmptyState
                icon={Icons.SearchX}
                title="No products found"
                description="Try another keyword, adjust the price range or clear filters."
                action={<button type="button" className="btn btn-primary" onClick={clearAll}>Clear Filters</button>}
              />
            ) : (
              <div className="product-grid">
                {catalog.items.map((product, index) => (
                  <ProductCard key={product._id} product={product} index={index} />
                ))}
              </div>
            )}

            {pagination.pages > 1 && (
              <div className="pagination">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => handlePageChange(page - 1)}
                  aria-label="Previous page"
                >
                  <Icons.ChevronLeft size={16} /> Prev
                </button>

                <span className="page-indicator">
                  Page <strong>{pagination.page}</strong> of {pagination.pages}
                </span>

                <button
                  type="button"
                  disabled={page >= pagination.pages}
                  onClick={() => handlePageChange(page + 1)}
                  aria-label="Next page"
                >
                  Next <Icons.ChevronRight size={16} />
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
