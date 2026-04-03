import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductCard from './ProductCard';
import { useProducts, useCategories } from '../hooks/useProducts';
import { resolveProductImage } from '../utils/productImages';

const API_BASE = process.env.REACT_APP_API_URL || '/api';

const BANNERS = [
    { title: 'Shop the Best\nDeals Online', sub: 'Explore top products across Groceries, Electronics, Books, and Mobiles — all at unbeatable prices.', cta: 'Shop Now', bg: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 60%, #0f3460 100%)' },
    { title: 'New Arrivals\nEvery Week', sub: 'Fresh picks from top brands. Discover trending gadgets, bestselling books, and daily essentials.', cta: 'Explore Now', bg: 'linear-gradient(135deg, #2d3436 0%, #636e72 100%)' },
    { title: 'Up to 40% Off\nSelected Items', sub: 'Limited time offer on bestselling products. Premium quality at exceptional prices.', cta: 'View Deals', bg: 'linear-gradient(135deg, #c8572d 0%, #8b3d20 100%)' },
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

        // Set a good-looking default tilt even when animation is disabled.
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

            // Idle gentle motion when not interacting.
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
        const px = (e.clientX - rect.left) / rect.width - 0.5; // -0.5..0.5
        const py = (e.clientY - rect.top) / rect.height - 0.5;

        const pxNorm = (e.clientX - rect.left) / rect.width;
        const pyNorm = (e.clientY - rect.top) / rect.height;
        if (cardRef.current) {
            cardRef.current.style.setProperty('--px', String(Math.max(0, Math.min(1, pxNorm))));
            cardRef.current.style.setProperty('--py', String(Math.max(0, Math.min(1, pyNorm))));
        }

        // Smooth tilt range for an elegant premium feel.
        const x = (-py * 16);
        const y = (px * 22);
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
                                <div className="hero-product3d-name" title={name}>{name}</div>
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
        const t = setInterval(() => setIdx(i => (i + 1) % BANNERS.length), 5000);
        return () => clearInterval(t);
    }, []);

    const b = BANNERS[idx];
    const featuredPool = useMemo(() => {
        if (!Array.isArray(products) || products.length === 0) return [];
        const deals = products.filter(p => p && p.mrp && p.mrp > p.price);
        if (deals.length) return deals;
        return products;
    }, [products]);

    const featured = featuredPool.length ? featuredPool[idx % featuredPool.length] : null;
    return (
        <section className="hero-carousel" style={{ background: b.bg }}>
            <div key={idx} className="hero-slide">
                <div className="hero-content">
                    <div className="hero-text">
                        <span className="hero-eyebrow">Kushil Ecom</span>
                        <h1 className="hero-title" style={{ whiteSpace: 'pre-line' }}>{b.title}</h1>
                        <p className="hero-subtitle">{b.sub}</p>
                        <button className="hero-cta">{b.cta} <span style={{ fontSize: '1.05em' }}>→</span></button>
                    </div>

                    <div className="hero-3d-slot">
                        <Product3DPreview product={featured} />
                    </div>
                </div>
            </div>
            <div className="hero-dots">
                {BANNERS.map((_, i) => (
                    <button key={i} className={`hero-dot ${i === idx ? 'active' : ''}`} onClick={() => setIdx(i)} />
                ))}
            </div>
        </section>
    );
}

function DealsCarousel({ products }) {
    const ref = useRef(null);
    const deals = products.filter(p => p.mrp && p.mrp > p.price);

    if (deals.length === 0) return null;

    const scroll = (dir) => {
        // Keep arrow scrolling aligned with card width.
        if (ref.current) ref.current.scrollBy({ left: dir * 240, behavior: 'smooth' });
    };

    return (
        <div className="deals-section">
            <div className="deals-header">
                <div style={{ display: 'flex', alignItems: 'center' }}>
                    <h2 className="deals-title">Today's Deals</h2>
                    <span className="deals-badge">Limited Time</span>
                </div>
                <div className="deals-nav">
                    <button className="deals-arrow" onClick={() => scroll(-1)}>‹</button>
                    <button className="deals-arrow" onClick={() => scroll(1)}>›</button>
                </div>
            </div>
            <div ref={ref} className="deals-track">
                {[...deals, ...deals].map((p, i) => {
                    const disc = Math.round(((p.mrp - p.price) / p.mrp) * 100);
                    const imgSrc = resolveProductImage(p);
                    return (
                        <a href={`/product/${p.item_code}`} key={`${p.item_code}-${i}`} className="deal-card" style={{ textDecoration: 'none', color: 'inherit' }}>
                            <div className="deal-card-img">
                                <img src={imgSrc} alt={p.item_name} />
                                {disc > 0 && <span className="deal-discount-badge">{disc}% off</span>}
                            </div>
                            <div className="deal-card-name">{p.item_name}</div>
                            <div className="deal-card-price">
                                <span className="current">₹{p.price.toLocaleString('en-IN')}</span>
                                <span className="original">₹{p.mrp.toLocaleString('en-IN')}</span>
                            </div>
                        </a>
                    );
                })}
            </div>
        </div>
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

    // Fetch brands on mount
    useEffect(() => {
        fetch(`${API_BASE}/brands`)
            .then(res => res.json())
            .then(data => { if (data.success) setBrands(data.data); })
            .catch(() => { });
    }, []);

    const toggleBrand = (brand) => {
        setSelectedBrands(prev =>
            prev.includes(brand) ? prev.filter(b => b !== brand) : [...prev, brand]
        );
    };

    const clearAdvancedFilters = () => {
        setPriceRange({ min: '', max: '' });
        setSelectedBrands([]);
        setMinRating(0);
    };

    const hasAdvancedFilters = priceRange.min || priceRange.max || selectedBrands.length > 0 || minRating > 0;

    const filters = useMemo(() => ({
        category: category !== 'All' ? category : '',
        search: searchFromURL,
        sort,
        in_stock: inStockOnly,
        brand: selectedBrands.join(','),
        price_min: priceRange.min,
        price_max: priceRange.max,
        min_rating: minRating || ''
    }), [category, searchFromURL, sort, inStockOnly, selectedBrands, priceRange, minRating]);

    const { products, loading, error } = useProducts(filters);
    const categories = useCategories();

    return (
        <div className="home">
            <HeroBanner products={products} />
            <DealsCarousel products={products} />

            <div className="container">
                <div className="filters-bar">
                    <div className="category-pills">
                        {categories.map(cat => (
                            <button key={cat} className={`pill ${category === cat ? 'active' : ''}`} onClick={() => setCategory(cat)}>
                                {cat}
                            </button>
                        ))}
                    </div>
                    <div className="filter-controls">
                        <button
                            className={`pill filter-toggle-btn ${showAdvanced ? 'active' : ''} ${hasAdvancedFilters ? 'has-filters' : ''}`}
                            onClick={() => setShowAdvanced(!showAdvanced)}
                        >
                            ⚙ Filters {hasAdvancedFilters && <span className="filter-count-dot" />}
                        </button>
                        <label className="stock-toggle">
                            <input type="checkbox" checked={inStockOnly} onChange={(e) => setInStockOnly(e.target.checked)} />
                            <span>In Stock Only</span>
                        </label>
                        <select className="sort-select" value={sort} onChange={(e) => setSort(e.target.value)}>
                            <option value="">Relevance</option>
                            <option value="price_low">Price: Low → High</option>
                            <option value="price_high">Price: High → Low</option>
                            <option value="name">Name: A → Z</option>
                        </select>
                    </div>
                </div>

                {/* Advanced Filters Panel */}
                {showAdvanced && (
                    <div className="advanced-filters" style={{ animation: 'enter .25s ease both' }}>
                        {/* Price Range */}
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

                        {/* Brand Filter */}
                        {brands.length > 0 && (
                            <div className="filter-group">
                                <h4 className="filter-group-title">Brand</h4>
                                <div className="brand-chips">
                                    {brands.map(brand => (
                                        <button
                                            key={brand}
                                            className={`brand-chip ${selectedBrands.includes(brand) ? 'active' : ''}`}
                                            onClick={() => toggleBrand(brand)}
                                        >
                                            {brand}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Rating Filter */}
                        <div className="filter-group">
                            <h4 className="filter-group-title">Minimum Rating</h4>
                            <div className="rating-filter-options">
                                {[0, 4, 3, 2, 1].map(r => (
                                    <button
                                        key={r}
                                        className={`rating-filter-btn ${minRating === r ? 'active' : ''}`}
                                        onClick={() => setMinRating(r)}
                                    >
                                        {r === 0 ? 'All' : `${r}★ & up`}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {hasAdvancedFilters && (
                            <button className="clear-filters-btn" onClick={clearAdvancedFilters}>
                                Clear all filters
                            </button>
                        )}
                    </div>
                )}

                {searchFromURL && (
                    <div className="search-info">
                        Results for "<strong>{searchFromURL}</strong>"
                        <span className="result-count">{products.length} found</span>
                    </div>
                )}

                {loading ? (
                    <div className="loading-grid">
                        {[...Array(6)].map((_, i) => (
                            <div key={i} className="skeleton-card"><div className="skeleton-img" /><div className="skeleton-text" /><div className="skeleton-text short" /></div>
                        ))}
                    </div>
                ) : error ? (
                    <div className="error-state">
                        <div className="error-icon">!</div>
                        <h3>Connection Error</h3>
                        <p>{error}</p>
                        <p className="error-hint">Run: <code>cd backend && npm start</code></p>
                    </div>
                ) : products.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-icon">∅</div>
                        <h3>No products found</h3>
                        <p>Try adjusting your search or filters</p>
                    </div>
                ) : (
                    <div className="product-grid">
                        {products.map((product, idx) => (
                            <ProductCard key={product.item_code} product={product} index={idx} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default Home;
