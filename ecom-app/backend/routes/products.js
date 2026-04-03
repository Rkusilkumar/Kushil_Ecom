const express = require('express');
const router = express.Router();

// Use mock service only
const service = require('../services/mock');

// In-memory cache
let catalogCache = null;
let cacheTime = 0;
const CACHE_TTL = parseInt(process.env.CACHE_TTL) || 60000; // 1 min default

// GET /api/products — full product catalog
router.get('/products', async (req, res) => {
    try {
        const now = Date.now();

        // Use cache if fresh
        if (catalogCache && (now - cacheTime) < CACHE_TTL) {
            return res.json({ success: true, data: filterProducts(catalogCache, req.query), total: catalogCache.length });
        }

        catalogCache = await service.getProductCatalog();
        cacheTime = now;

        const filtered = filterProducts(catalogCache, req.query);
        res.json({ success: true, data: filtered, total: catalogCache.length });

    } catch (err) {
        console.error('Products fetch error:', err.message);
        res.status(500).json({ success: false, error: err.message });
    }
});

// GET /api/products/:itemCode — single product
router.get('/products/:itemCode', async (req, res) => {
    try {
        let product = null;
        if (catalogCache) {
            product = catalogCache.find(p => p.item_code === req.params.itemCode);
        }
        if (!product && service.getProductByCode) {
            product = await service.getProductByCode(req.params.itemCode);
        }
        if (!product) {
            return res.status(404).json({ success: false, error: 'Product not found' });
        }
        res.json({ success: true, data: product });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// GET /api/products/:itemCode/stock — live stock check
router.get('/products/:itemCode/stock', async (req, res) => {
    try {
        const stock = await service.getStock(req.params.itemCode);
        if (!stock) {
            return res.status(404).json({ success: false, error: 'Item not found' });
        }
        res.json({ success: true, ...stock });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// GET /api/categories — item groups
router.get('/categories', async (req, res) => {
    try {
        if (service.getItemGroups) {
            const groups = await service.getItemGroups();
            return res.json({ success: true, data: groups });
        }
        // Fallback: extract from catalog
        if (catalogCache) {
            const groups = [...new Set(catalogCache.map(p => p.item_group))];
            return res.json({ success: true, data: groups });
        }
        res.json({ success: true, data: [] });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// GET /api/brands — unique brands
router.get('/brands', async (req, res) => {
    try {
        if (catalogCache) {
            const brands = [...new Set(catalogCache.map(p => p.brand).filter(Boolean))];
            return res.json({ success: true, data: brands });
        }
        catalogCache = await service.getProductCatalog();
        cacheTime = Date.now();
        const brands = [...new Set(catalogCache.map(p => p.brand).filter(Boolean))];
        res.json({ success: true, data: brands });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// GET /api/price-range — min/max price
router.get('/price-range', async (req, res) => {
    try {
        if (!catalogCache) {
            catalogCache = await service.getProductCatalog();
            cacheTime = Date.now();
        }
        const prices = catalogCache.map(p => p.price);
        res.json({
            success: true,
            data: { min: Math.min(...prices), max: Math.max(...prices) }
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// POST /api/cache/clear — force refresh
router.post('/cache/clear', (req, res) => {
    catalogCache = null;
    cacheTime = 0;
    res.json({ success: true, message: 'Cache cleared' });
});

// Helper: filter products by query params
function filterProducts(products, query) {
    let result = [...products];

    // Filter by category
    if (query.category && query.category !== 'All') {
        result = result.filter(p => p.item_group === query.category);
    }

    // Filter by search term
    if (query.search) {
        const term = query.search.toLowerCase();
        result = result.filter(p =>
            p.item_name.toLowerCase().includes(term) ||
            p.item_code.toLowerCase().includes(term) ||
            (p.description && p.description.toLowerCase().includes(term))
        );
    }

    // Filter by stock availability
    if (query.in_stock === 'true') {
        result = result.filter(p => p.in_stock);
    }

    // Filter by brand
    if (query.brand) {
        const brands = query.brand.split(',').map(b => b.trim().toLowerCase());
        result = result.filter(p => p.brand && brands.includes(p.brand.toLowerCase()));
    }

    // Filter by price range
    if (query.price_min) {
        result = result.filter(p => p.price >= parseFloat(query.price_min));
    }
    if (query.price_max) {
        result = result.filter(p => p.price <= parseFloat(query.price_max));
    }

    // Filter by minimum rating
    if (query.min_rating) {
        result = result.filter(p => (p.rating || 0) >= parseFloat(query.min_rating));
    }

    // Sort
    if (query.sort === 'price_low') {
        result.sort((a, b) => a.price - b.price);
    } else if (query.sort === 'price_high') {
        result.sort((a, b) => b.price - a.price);
    } else if (query.sort === 'name') {
        result.sort((a, b) => a.item_name.localeCompare(b.item_name));
    }

    return result;
}

module.exports = router;
