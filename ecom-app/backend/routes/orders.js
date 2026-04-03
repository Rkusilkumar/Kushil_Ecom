const express = require('express');
const router = express.Router();

let mockOrders = [];
let orderCounter = 1000;

// POST /api/orders — place an order
router.post('/orders', async (req, res) => {
    try {
        const { customer_name, email, phone, address, items, payment_id, payment_method } = req.body;

        if (!customer_name || !phone || !items || items.length === 0) {
            return res.status(400).json({
                success: false,
                error: 'Customer name, phone, and at least one item required'
            });
        }

        // Mock order
        orderCounter++;
        const now = new Date();
        const order = {
            order_id: `SO-${orderCounter}`,
            customer_name,
            email: email || '',
            phone,
            address: address || '',
            payment_method: payment_method || 'cod',
            payment_id: payment_id || null,
            payment_status: payment_id ? 'Paid' : 'Pending',
            items: items.map(item => ({
                item_code: item.item_code,
                item_name: item.item_name,
                qty: item.qty,
                rate: item.price,
                amount: item.price * item.qty
            })),
            total: items.reduce((sum, i) => sum + (i.price * i.qty), 0),
            status: 'Confirmed',
            order_date: now.toISOString(),
            delivery_date: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            tracking: [
                { status: 'Confirmed', timestamp: now.toISOString(), message: 'Order placed successfully' }
            ]
        };

        mockOrders.push(order);

        const payInfo = payment_id ? `Razorpay: ${payment_id}` : 'COD';
        console.log(`  Order: ${order.order_id} | ${customer_name} | ₹${order.total} | ${payInfo}`);

        res.json({
            success: true,
            order_id: order.order_id,
            message: `Order ${order.order_id} placed successfully`,
            data: order
        });

    } catch (err) {
        console.error('Order error:', err.message);
        res.status(500).json({ success: false, error: err.message });
    }
});

router.get('/orders', (req, res) => {
    res.json({ success: true, data: mockOrders });
});

router.get('/orders/:id', (req, res) => {
    const order = mockOrders.find(o => o.order_id === req.params.id);
    if (!order) return res.status(404).json({ success: false, error: 'Order not found' });
    res.json({ success: true, data: order });
});

// PATCH /api/orders/:id/status — update order status (for testing/admin)
router.patch('/orders/:id/status', (req, res) => {
    const order = mockOrders.find(o => o.order_id === req.params.id);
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
        message: message || `Order ${status.toLowerCase()}`
    });

    console.log(`  Order ${order.order_id} status updated to: ${status}`);
    res.json({ success: true, data: order });
});

// Expose orders for admin module
router.getOrders = () => mockOrders;

module.exports = router;
