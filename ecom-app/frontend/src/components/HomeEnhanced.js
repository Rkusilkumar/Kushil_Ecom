import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import ProductCard from './ProductCard';
import AnimatedCard from './AnimatedCard';
import Timeline from './Timeline';
import ParallaxSection from './ParallaxSection';
import { useProducts, useCategories } from '../hooks/useProducts';
import { resolveProductImage } from '../utils/productImages';
import {
  containerVariants,
  itemVariants,
  fadeInUpVariants,
  slideInLeftVariants,
  slideInRightVariants,
  pageTransitionVariants,
  staggerContainer,
  staggerItem,
} from '../utils/animations';

const API_BASE = process.env.REACT_APP_API_URL || '/api';

const BANNERS = [
  {
    title: 'Shop the Best\nDeals Online',
    sub: 'Explore top products across Groceries, Electronics, Books, and Mobiles — all at unbeatable prices.',
    cta: 'Shop Now',
    bg: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 60%, #0f3460 100%)',
  },
  {
    title: 'New Arrivals\nEvery Week',
    sub: 'Fresh picks from top brands. Discover trending gadgets, bestselling books, and daily essentials.',
    cta: 'Explore Now',
    bg: 'linear-gradient(135deg, #2d3436 0%, #636e72 100%)',
  },
  {
    title: 'Up to 40% Off\nSelected Items',
    sub: 'Limited time offer on bestselling products. Premium quality at exceptional prices.',
    cta: 'View Deals',
    bg: 'linear-gradient(135deg, #c8572d 0%, #8b3d20 100%)',
  },
];

function Product3DPreview({ product }) {
  const outerRef = useRef(null);
  const cardRef = useRef(null);
  const animRef = useRef(0);
  const interactingRef = useRef(false);
  const targetRot = useRef({ x: 10, y: -18 });
  const currentRot = useRef({ x: 10, y: -18 });
  const [swapKey, setSwapKey] = useState(0);

  useEffect(() => {
    setSwapKey((k) => k + 1);
  }, [product?.item_code]);

  useEffect(() => {
    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const card = cardRef.current;
    if (!card) return;

    const initial = { x: 10, y: -18 };
    currentRot.current = initial;
    targetRot.current = initial;
    card.style.transform = `rotateX(${initial.x}deg) rotateY(${initial.y}deg)`;
    card.style.setProperty('--px', '0.5');
    card.style.setProperty('--py', '0.5');

    if (reduceMotion) return;

    let start = performance.now();
    const tick = () => {
      const t = (performance.now() - start) / 1000;

      if (!interactingRef.current) {
        targetRot.current.x = 8 + Math.cos(t * 0.45) * 3.5;
        targetRot.current.y = -18 + Math.sin(t * 0.33) * 8;
      }

      const dx = targetRot.current.x - currentRot.current.x;
      const dy = targetRot.current.y - currentRot.current.y;
      currentRot.current.x += dx * 0.085;
      currentRot.current.y += dy * 0.085;

      if (cardRef.current) {
        cardRef.current.style.transform = `rotateX(${currentRot.current.x}deg) rotateY(${currentRot.current.y}deg)`;
      }

      animRef.current = requestAnimationFrame(tick);
    };

    animRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animRef.current);
  }, []);

  const onPointerMove = (e) => {
    if (!outerRef.current) return;

    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return;

    interactingRef.current = true;

    const rect = outerRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;

    const pxNorm = (e.clientX - rect.left) / rect.width;
    const pyNorm = (e.clientY - rect.top) / rect.height;
    if (cardRef.current) {
      cardRef.current.style.setProperty('--px', String(Math.max(0, Math.min(1, pxNorm))));
      cardRef.current.style.setProperty('--py', String(Math.max(0, Math.min(1, pyNorm))));
    }

    const x = -py * 16;
    const y = px * 22;
    targetRot.current.x = Math.max(-18, Math.min(18, x));
    targetRot.current.y = Math.max(-28, Math.min(28, y));
  };

  const onPointerLeave = () => {
    interactingRef.current = false;
    if (cardRef.current) {
      cardRef.current.style.setProperty('--px', '0.5');
      cardRef.current.style.setProperty('--py', '0.5');
    }
  };

  const href = product?.item_code ? `/product/${product.item_code}` : null;
  const name = product?.item_name || product?.name || 'Featured Product';
  const price = Number(product?.price);
  const mrp = Number(product?.mrp);
  const hasDiscount = Number.isFinite(price) && Number.isFinite(mrp) && mrp > price;
  const discount = hasDiscount ? Math.round(((mrp - price) / mrp) * 100) : 0;

  const priceText = Number.isFinite(price) ? `₹${price.toLocaleString('en-IN')}` : '—';
  const mrpText = Number.isFinite(mrp) ? `₹${mrp.toLocaleString('en-IN')}` : null;

  const Tag = href ? 'a' : 'div';
  const imgSrc = resolveProductImage(product);

  return (
    <Tag
      ref={outerRef}
      className="hero-product3d-outer"
      href={href || undefined}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      aria-label={href ? `View ${name}` : 'Featured product'}
    >
      <div className="hero-product3d" ref={cardRef}>
        <div className="hero-product3d-face hero-product3d-back" aria-hidden="true" />
        <div className="hero-product3d-face hero-product3d-front">
          <div key={swapKey} className="hero-product3d-front-inner">
            <div className="hero-product3d-imgWrap" aria-hidden="true">
              <img className="hero-product3d-img" src={imgSrc} alt="" />
            </div>
            <div className="hero-product3d-meta">
              <div className="hero-product3d-meta-left">
                {hasDiscount && <span className="hero-product3d-discount">{discount}% off</span>}
              </div>
              <div className="hero-product3d-meta-right">
                <div className="hero-product3d-name" title={name}>
                  {name}
                </div>
                <div className="hero-product3d-pricing">
                  <span className="hero-product3d-price">{priceText}</span>
                  {mrpText && <span className="hero-product3d-mrp">{mrpText}</span>}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Tag>
  );
}

function HeroBanner({ products }) {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setIdx((i) => (i + 1) % BANNERS.length), 5000);
    return () => clearInterval(t);
  }, []);

  const b = BANNERS[idx];
  const featuredPool = useMemo(() => {
    if (!Array.isArray(products) || products.length === 0) return [];
    const deals = products.filter((p) => p && p.mrp && p.mrp > p.price);
    if (deals.length) return deals;
    return products;
  }, [products]);

  const featured = featuredPool.length ? featuredPool[idx % featuredPool.length] : null;

  return (
    <motion.section
      className="hero-carousel"
      style={{ background: b.bg }}
      initial="hidden"
      animate="visible"
      variants={pageTransitionVariants}
    >
      <motion.div
        key={idx}
        className="hero-slide"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.6 }}
      >
        <motion.div
          className="hero-content"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.div className="hero-text" variants={slideInLeftVariants}>
            <motion.span
              className="hero-eyebrow"
              variants={itemVariants}
            >
              Kushil Ecom
            </motion.span>
            <motion.h1
              className="hero-title"
              style={{ whiteSpace: 'pre-line' }}
              variants={itemVariants}
            >
              {b.title}
            </motion.h1>
            <motion.p
              className="hero-subtitle"
              variants={itemVariants}
            >
              {b.sub}
            </motion.p>
            <motion.button
              className="hero-cta"
              variants={itemVariants}
              whileHover={{ scale: 1.05, boxShadow: '0 12px 30px rgba(0,0,0,0.2)' }}
              whileTap={{ scale: 0.95 }}
            >
              {b.cta} <span style={{ fontSize: '1.05em' }}>→</span>
            </motion.button>
          </motion.div>

          <motion.div
            className="hero-3d-slot"
            variants={slideInRightVariants}
          >
            <Product3DPreview product={featured} />
          </motion.div>
        </motion.div>
      </motion.div>
      <motion.div
        className="hero-dots"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        {BANNERS.map((_, i) => (
          <motion.button
            key={i}
            className={`hero-dot ${i === idx ? 'active' : ''}`}
            onClick={() => setIdx(i)}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
          />
        ))}
      </motion.div>
    </motion.section>
  );
}

function DealsCarousel({ products }) {
  const ref = useRef(null);
  const deals = products.filter((p) => p.mrp && p.mrp > p.price);

  if (deals.length === 0) return null;

  const scroll = (dir) => {
    if (ref.current) ref.current.scrollBy({ left: dir * 240, behavior: 'smooth' });
  };

  return (
    <motion.div
      className="deals-section"
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      viewport={{ once: false, amount: 0.2 }}
    >
      <motion.div
        className="deals-header"
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: false }}
      >
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <motion.h2
            className="deals-title"
            variants={itemVariants}
          >
            Today's Deals
          </motion.h2>
          <motion.span
            className="deals-badge"
            variants={itemVariants}
            whileHover={{ scale: 1.1 }}
          >
            Limited Time
          </motion.span>
        </div>
        <motion.div
          className="deals-nav"
          variants={containerVariants}
        >
          <motion.button
            className="deals-arrow"
            onClick={() => scroll(-1)}
            whileHover={{ scale: 1.1, backgroundColor: '#667eea' }}
            whileTap={{ scale: 0.95 }}
            variants={itemVariants}
          >
            ‹
          </motion.button>
          <motion.button
            className="deals-arrow"
            onClick={() => scroll(1)}
            whileHover={{ scale: 1.1, backgroundColor: '#667eea' }}
            whileTap={{ scale: 0.95 }}
            variants={itemVariants}
          >
            ›
          </motion.button>
        </motion.div>
      </motion.div>
      <motion.div
        ref={ref}
        className="deals-track"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.6 }}
        viewport={{ once: false }}
      >
        {[...deals, ...deals].map((p, i) => {
          const disc = Math.round(((p.mrp - p.price) / p.mrp) * 100);
          const imgSrc = resolveProductImage(p);
          return (
            <motion.a
              href={`/product/${p.item_code}`}
              key={`${p.item_code}-${i}`}
              className="deal-card"
              style={{ textDecoration: 'none', color: 'inherit' }}
              whileHover={{ y: -8, boxShadow: '0 20px 40px rgba(0,0,0,0.15)' }}
              transition={{ duration: 0.3 }}
            >
              <div className="deal-card-img">
                <motion.img
                  src={imgSrc}
                  alt={p.item_name}
                  whileHover={{ scale: 1.1 }}
                  transition={{ duration: 0.4 }}
                />
                {disc > 0 && <span className="deal-discount-badge">{disc}% off</span>}
              </div>
              <div className="deal-card-name">{p.item_name}</div>
              <div className="deal-card-price">
                <span className="current">₹{p.price.toLocaleString('en-IN')}</span>
                <span className="original">₹{p.mrp.toLocaleString('en-IN')}</span>
              </div>
            </motion.a>
          );
        })}
      </motion.div>
    </motion.div>
  );
}

function Home() {
  const [searchParams] = useSearchParams();
  const searchFromURL = searchParams.get('search') || '';
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [priceRange, setPriceRange] = useState({ min: '', max: '' });
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [minRating, setMinRating] = useState(0);
  const [brands, setBrands] = useState([]);

  useEffect(() => {
    fetch(`${API_BASE}/brands`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setBrands(data.data);
      })
      .catch(() => {});
  }, []);

  const toggleBrand = (brand) => {
    setSelectedBrands((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand]
    );
  };

  const clearAdvancedFilters = () => {
    setPriceRange({ min: '', max: '' });
    setSelectedBrands([]);
    setMinRating(0);
  };

  const hasAdvancedFilters =
    priceRange.min || priceRange.max || selectedBrands.length > 0 || minRating > 0;

  const filters = useMemo(
    () => ({
      category: category !== 'All' ? category : '',
      search: searchFromURL,
      sort,
      in_stock: inStockOnly,
      brand: selectedBrands.join(','),
      price_min: priceRange.min,
      price_max: priceRange.max,
      min_rating: minRating || '',
    }),
    [category, searchFromURL, sort, inStockOnly, selectedBrands, priceRange, minRating]
  );

  const { products, loading, error } = useProducts(filters);
  const categories = useCategories();

  return (
    <motion.div
      className="home"
      initial="hidden"
      animate="visible"
      variants={pageTransitionVariants}
    >
      <HeroBanner products={products} />
      <DealsCarousel products={products} />

      <div className="container">
        <motion.div
          className="filters-bar"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: false }}
        >
          <motion.div
            className="category-pills"
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: false }}
          >
            {categories.map((cat) => (
              <motion.button
                key={cat}
                className={`pill ${category === cat ? 'active' : ''}`}
                onClick={() => setCategory(cat)}
                variants={staggerItem}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {cat}
              </motion.button>
            ))}
          </motion.div>
          <motion.div
            className="filter-controls"
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: false }}
          >
            <motion.button
              className={`pill filter-toggle-btn ${showAdvanced ? 'active' : ''} ${
                hasAdvancedFilters ? 'has-filters' : ''
              }`}
              onClick={() => setShowAdvanced(!showAdvanced)}
              variants={staggerItem}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              ⚙ Filters {hasAdvancedFilters && <span className="filter-count-dot" />}
            </motion.button>
            <motion.label
              className="stock-toggle"
              variants={staggerItem}
              whileHover={{ scale: 1.02 }}
            >
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
              />
              <span>In Stock Only</span>
            </motion.label>
            <motion.select
              className="sort-select"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              variants={staggerItem}
              whileHover={{ scale: 1.02 }}
            >
              <option value="">Relevance</option>
              <option value="price_low">Price: Low → High</option>
              <option value="price_high">Price: High → Low</option>
              <option value="name">Name: A → Z</option>
            </motion.select>
          </motion.div>
        </motion.div>

        {showAdvanced && (
          <motion.div
            className="advanced-filters"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="filter-group">
              <h4 className="filter-group-title">Price Range</h4>
              <div className="price-range-inputs">
                <input
                  type="number"
                  className="price-input"
                  placeholder="Min ₹"
                  value={priceRange.min}
                  onChange={(e) => setPriceRange({ ...priceRange, min: e.target.value })}
                />
                <span className="price-range-sep">—</span>
                <input
                  type="number"
                  className="price-input"
                  placeholder="Max ₹"
                  value={priceRange.max}
                  onChange={(e) => setPriceRange({ ...priceRange, max: e.target.value })}
                />
              </div>
            </div>

            {brands.length > 0 && (
              <div className="filter-group">
                <h4 className="filter-group-title">Brand</h4>
                <motion.div
                  className="brand-chips"
                  variants={staggerContainer}
                  initial="hidden"
                  animate="visible"
                >
                  {brands.map((brand) => (
                    <motion.button
                      key={brand}
                      className={`brand-chip ${selectedBrands.includes(brand) ? 'active' : ''}`}
                      onClick={() => toggleBrand(brand)}
                      variants={staggerItem}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      {brand}
                    </motion.button>
                  ))}
                </motion.div>
              </div>
            )}

            <div className="filter-group">
              <h4 className="filter-group-title">Minimum Rating</h4>
              <motion.div
                className="rating-filter-options"
                variants={staggerContainer}
                initial="hidden"
                animate="visible"
              >
                {[0, 4, 3, 2, 1].map((r) => (
                  <motion.button
                    key={r}
                    className={`rating-filter-btn ${minRating === r ? 'active' : ''}`}
                    onClick={() => setMinRating(r)}
                    variants={staggerItem}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {r === 0 ? 'All' : `${r}★ & up`}
                  </motion.button>
                ))}
              </motion.div>
            </div>

            {hasAdvancedFilters && (
              <motion.button
                className="clear-filters-btn"
                onClick={clearAdvancedFilters}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                Clear all filters
              </motion.button>
            )}
          </motion.div>
        )}

        {searchFromURL && (
          <motion.div
            className="search-info"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            Results for "<strong>{searchFromURL}</strong>"
            <span className="result-count">{products.length} found</span>
          </motion.div>
        )}

        {loading ? (
          <motion.div
            className="loading-grid"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {[...Array(6)].map((_, i) => (
              <motion.div
                key={i}
                className="skeleton-card"
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                <div className="skeleton-img" />
                <div className="skeleton-text" />
                <div className="skeleton-text short" />
              </motion.div>
            ))}
          </motion.div>
        ) : error ? (
          <motion.div
            className="error-state"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
          >
            <div className="error-icon">!</div>
            <h3>Connection Error</h3>
            <p>{error}</p>
            <p className="error-hint">
              Run: <code>cd backend && npm start</code>
            </p>
          </motion.div>
        ) : products.length === 0 ? (
          <motion.div
            className="empty-state"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
          >
            <div className="empty-icon">∅</div>
            <h3>No products found</h3>
            <p>Try adjusting your search or filters</p>
          </motion.div>
        ) : (
          <motion.div
            className="product-grid"
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: false, amount: 0.1 }}
          >
            {products.map((product, idx) => (
              <motion.div
                key={product.item_code}
                variants={staggerItem}
              >
                <ProductCard product={product} index={idx} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}

export default Home;
