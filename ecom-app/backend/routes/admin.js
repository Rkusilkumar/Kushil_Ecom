const express = require('express');
const router = express.Router();

// ─── Admin credentials (in production, use a database + hashing) ───
const ADMIN_USERS = [
    { id: 1, username: 'admin', password: 'admin123', name: 'Kushil Admin', role: 'Super Admin', avatar: 'KA' }
];

let adminSessions = {};

function generateToken() {
    return 'adm_' + Date.now().toString(36) + Math.random().toString(36).substr(2, 12);
}

// Middleware: verify admin token
function requireAdmin(req, res, next) {
    const token = req.headers['x-admin-token'];
    if (!token || !adminSessions[token]) {
        return res.status(401).json({ success: false, error: 'Unauthorized — admin login required' });
    }
    req.admin = adminSessions[token];
    next();
}

// ─── AUTH ───
router.post('/admin/login', (req, res) => {
    const { username, password } = req.body;
    const admin = ADMIN_USERS.find(u => u.username === username && u.password === password);
    if (!admin) {
        return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }
    const token = generateToken();
    adminSessions[token] = { id: admin.id, username: admin.username, name: admin.name, role: admin.role, avatar: admin.avatar };
    res.json({ success: true, token, admin: { id: admin.id, name: admin.name, role: admin.role, avatar: admin.avatar } });
});

router.post('/admin/logout', (req, res) => {
    const token = req.headers['x-admin-token'];
    if (token) delete adminSessions[token];
    res.json({ success: true });
});

router.get('/admin/me', requireAdmin, (req, res) => {
    res.json({ success: true, admin: req.admin });
});

// ─── DASHBOARD STATS ───
router.get('/admin/dashboard', requireAdmin, async (req, res) => {
    try {
        const mockService = require('../services/mock');
        const products = await mockService.getProductCatalog();

        // Get orders from the orders module's in-memory store
        const orderRoutes = require('./orders');
        const orders = orderRoutes.getOrders ? orderRoutes.getOrders() : [];

        const totalRevenue = orders.reduce((sum, o) => sum + (o.total || 0), 0);
        const totalOrders = orders.length;
        const totalProducts = products.length;
        const inStockProducts = products.filter(p => p.in_stock).length;
        const outOfStockProducts = products.filter(p => !p.in_stock).length;
        const lowStockProducts = products.filter(p => p.stock_qty > 0 && p.stock_qty <= 10).length;
        const totalInventoryValue = products.reduce((sum, p) => sum + (p.price * p.stock_qty), 0);
        const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

        // Order status breakdown
        const statusBreakdown = {};
        orders.forEach(o => {
            statusBreakdown[o.status] = (statusBreakdown[o.status] || 0) + 1;
        });

        // Category breakdown
        const categoryBreakdown = {};
        products.forEach(p => {
            if (!categoryBreakdown[p.item_group]) {
                categoryBreakdown[p.item_group] = { count: 0, revenue: 0 };
            }
            categoryBreakdown[p.item_group].count++;
        });

        // Brand breakdown
        const brandBreakdown = {};
        products.forEach(p => {
            if (!brandBreakdown[p.brand]) {
                brandBreakdown[p.brand] = { count: 0, totalStock: 0 };
            }
            brandBreakdown[p.brand].count++;
            brandBreakdown[p.brand].totalStock += p.stock_qty;
        });

        // Top products by rating
        const topProducts = [...products].sort((a, b) => b.rating - a.rating).slice(0, 5);

        // Recent orders
        const recentOrders = [...orders].reverse().slice(0, 10);

        // Revenue by payment method
        const paymentMethodBreakdown = {};
        orders.forEach(o => {
            const method = o.payment_method || 'unknown';
            if (!paymentMethodBreakdown[method]) paymentMethodBreakdown[method] = { count: 0, total: 0 };
            paymentMethodBreakdown[method].count++;
            paymentMethodBreakdown[method].total += o.total || 0;
        });

        // Simulated daily revenue (last 7 days)
        const dailyRevenue = [];
        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dayStr = date.toLocaleDateString('en-IN', { weekday: 'short' });
            const dayOrders = orders.filter(o => {
                const oDate = new Date(o.order_date);
                return oDate.toDateString() === date.toDateString();
            });
            dailyRevenue.push({
                day: dayStr,
                date: date.toISOString().split('T')[0],
                revenue: dayOrders.reduce((s, o) => s + (o.total || 0), 0),
                orders: dayOrders.length
            });
        }

        res.json({
            success: true,
            data: {
                stats: {
                    totalRevenue,
                    totalOrders,
                    totalProducts,
                    inStockProducts,
                    outOfStockProducts,
                    lowStockProducts,
                    totalInventoryValue,
                    avgOrderValue,
                    totalCustomers: new Set(orders.map(o => o.phone)).size
                },
                statusBreakdown,
                categoryBreakdown,
                brandBreakdown,
                topProducts,
                recentOrders,
                paymentMethodBreakdown,
                dailyRevenue
            }
        });
    } catch (err) {
        console.error('Dashboard error:', err.message);
        res.status(500).json({ success: false, error: err.message });
    }
});

// ─── PRODUCT MANAGEMENT ───
router.get('/admin/products', requireAdmin, async (req, res) => {
    try {
        const mockService = require('../services/mock');
        const products = await mockService.getProductCatalog();
        res.json({ success: true, data: products, total: products.length });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

router.post('/admin/products', requireAdmin, async (req, res) => {
    try {
        const mockService = require('../services/mock');
        const product = req.body;

        if (!product.item_code || !product.item_name || !product.price) {
            return res.status(400).json({ success: false, error: 'item_code, item_name, and price are required' });
        }

        // Add defaults
        product.currency = product.currency || 'INR';
        product.in_stock = product.stock_qty > 0;
        product.uom = product.uom || 'Nos';
        product.rating = product.rating || 0;
        product.reviews = product.reviews || 0;
        product.mrp = product.mrp || product.price;

        if (mockService.addProduct) {
            mockService.addProduct(product);
        }
        res.json({ success: true, data: product, message: 'Product added successfully' });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

router.put('/admin/products/:itemCode', requireAdmin, async (req, res) => {
    try {
        const mockService = require('../services/mock');
        const updates = req.body;

        if (mockService.updateProduct) {
            const product = mockService.updateProduct(req.params.itemCode, updates);
            if (!product) return res.status(404).json({ success: false, error: 'Product not found' });
            return res.json({ success: true, data: product, message: 'Product updated successfully' });
        }
        res.status(400).json({ success: false, error: 'Update not supported in current mode' });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

router.delete('/admin/products/:itemCode', requireAdmin, async (req, res) => {
    try {
        const mockService = require('../services/mock');
        if (mockService.deleteProduct) {
            const deleted = mockService.deleteProduct(req.params.itemCode);
            if (!deleted) return res.status(404).json({ success: false, error: 'Product not found' });
            return res.json({ success: true, message: 'Product deleted successfully' });
        }
        res.status(400).json({ success: false, error: 'Delete not supported in current mode' });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// ─── ORDER MANAGEMENT ───
router.get('/admin/orders', requireAdmin, (req, res) => {
    const orderRoutes = require('./orders');
    const orders = orderRoutes.getOrders ? orderRoutes.getOrders() : [];
    const { status, search } = req.query;

    let filtered = [...orders];
    if (status && status !== 'all') {
        filtered = filtered.filter(o => o.status === status);
    }
    if (search) {
        const s = search.toLowerCase();
        filtered = filtered.filter(o =>
            o.order_id.toLowerCase().includes(s) ||
            o.customer_name.toLowerCase().includes(s) ||
            o.phone.includes(s)
        );
    }

    res.json({ success: true, data: filtered.reverse(), total: filtered.length });
});

router.patch('/admin/orders/:id/status', requireAdmin, (req, res) => {
    const orderRoutes = require('./orders');
    const orders = orderRoutes.getOrders ? orderRoutes.getOrders() : [];
    const order = orders.find(o => o.order_id === req.params.id);

    if (!order) return res.status(404).json({ success: false, error: 'Order not found' });

    const validStatuses = ['Confirmed', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'];
    const { status, message } = req.body;

    if (!status || !validStatuses.includes(status)) {
        return res.status(400).json({ success: false, error: `Invalid status. Use: ${validStatuses.join(', ')}` });
    }

    order.status = status;
    if (!order.tracking) order.tracking = [];
    order.tracking.push({
        status,
        timestamp: new Date().toISOString(),
        message: message || `Order ${status.toLowerCase()} by admin`
    });

    if (status === 'Delivered') order.payment_status = 'Paid';
    if (status === 'Cancelled') order.payment_status = 'Refunded';

    res.json({ success: true, data: order, message: `Order updated to ${status}` });
});

// ─── CUSTOMERS ───
router.get('/admin/customers', requireAdmin, (req, res) => {
    const orderRoutes = require('./orders');
    const orders = orderRoutes.getOrders ? orderRoutes.getOrders() : [];

    const customerMap = {};
    orders.forEach(o => {
        const key = o.phone;
        if (!customerMap[key]) {
            customerMap[key] = {
                name: o.customer_name,
                email: o.email || '',
                phone: o.phone,
                totalOrders: 0,
                totalSpent: 0,
                lastOrder: null,
                addresses: new Set()
            };
        }
        customerMap[key].totalOrders++;
        customerMap[key].totalSpent += o.total || 0;
        customerMap[key].lastOrder = o.order_date;
        if (o.address) customerMap[key].addresses.add(o.address);
    });

    const customers = Object.values(customerMap).map(c => ({
        ...c,
        addresses: [...c.addresses],
        avgOrderValue: c.totalOrders > 0 ? c.totalSpent / c.totalOrders : 0
    }));

    customers.sort((a, b) => b.totalSpent - a.totalSpent);

    res.json({ success: true, data: customers, total: customers.length });
});

module.exports = router;
