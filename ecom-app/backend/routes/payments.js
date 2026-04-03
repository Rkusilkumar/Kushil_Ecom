const express = require('express');
const router = express.Router();
const crypto = require('crypto');

// ─── Razorpay Setup ─────────────────────────────────
// In production, use: const Razorpay = require('razorpay');
// For now, we use Razorpay's API directly via axios
const axios = require('axios');

const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID || '';
const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || '';
const USE_RAZORPAY = RAZORPAY_KEY_ID && RAZORPAY_KEY_SECRET;

// In-memory storage for payment → order mapping
const paymentOrders = {};
let orderCounter = 2000;

// ─── POST /api/payments/create-order ─────────────────
// Creates a Razorpay order (amount in paise)
router.post('/payments/create-order', async (req, res) => {
    try {
        const { amount } = req.body;

        if (!amount || amount <= 0) {
            return res.status(400).json({ success: false, error: 'Invalid amount' });
        }

        // If Razorpay keys are configured, create real order
        if (USE_RAZORPAY) {
            const orderPayload = {
                amount: Math.round(amount * 100), // Convert to paise
                currency: 'INR',
                receipt: `receipt_${Date.now()}`
            };

            const response = await axios.post(
                'https://api.razorpay.com/v1/orders',
                orderPayload,
                {
                    auth: {
                        username: RAZORPAY_KEY_ID,
                        password: RAZORPAY_KEY_SECRET
                    }
                }
            );

            console.log(`✅ Razorpay Order created: ${response.data.id} | ₹${amount}`);

            return res.json({
                success: true,
                order: response.data,
                razorpay_key_id: RAZORPAY_KEY_ID
            });
        }

        // Mock mode — simulate Razorpay order creation
        const mockOrderId = `order_mock_${Date.now()}`;
        console.log(`📦 Mock Razorpay Order: ${mockOrderId} | ₹${amount}`);

        return res.json({
            success: true,
            order: {
                id: mockOrderId,
                amount: Math.round(amount * 100),
                currency: 'INR',
                receipt: `receipt_${Date.now()}`,
                status: 'created'
            },
            razorpay_key_id: RAZORPAY_KEY_ID || 'rzp_test_XXXXXXXXXXXXXX',
            mock: true
        });

    } catch (err) {
        console.error('Razorpay order creation failed:', err.response?.data || err.message);
        res.status(500).json({
            success: false,
            error: err.response?.data?.error?.description || 'Payment initiation failed'
        });
    }
});

// ─── POST /api/payments/verify ───────────────────────
// Verifies Razorpay payment signature and places order
router.post('/payments/verify', async (req, res) => {
    try {
        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature,
            customer,
            items
        } = req.body;

        if (!razorpay_order_id || !razorpay_payment_id) {
            return res.status(400).json({ success: false, error: 'Missing payment details' });
        }

        // Verify signature (only when real keys are configured)
        if (USE_RAZORPAY && razorpay_signature) {
            const expectedSignature = crypto
                .createHmac('sha256', RAZORPAY_KEY_SECRET)
                .update(`${razorpay_order_id}|${razorpay_payment_id}`)
                .digest('hex');

            if (expectedSignature !== razorpay_signature) {
                console.error('❌ Razorpay signature mismatch');
                return res.status(400).json({ success: false, error: 'Payment verification failed — signature mismatch' });
            }

            console.log(`✅ Payment verified: ${razorpay_payment_id}`);
        }

        // Create order after successful payment
        orderCounter++;
        const orderId = `SO-${orderCounter}`;

        const order = {
            order_id: orderId,
            customer_name: customer?.customer_name || 'Guest',
            email: customer?.email || '',
            phone: customer?.phone || '',
            address: customer?.address || '',
            city: customer?.city || '',
            pincode: customer?.pincode || '',
            payment_mode: 'Razorpay',
            razorpay_payment_id,
            razorpay_order_id,
            items: (items || []).map(item => ({
                item_code: item.item_code,
                item_name: item.item_name,
                qty: item.qty,
                rate: item.price,
                amount: item.price * item.qty
            })),
            total: (items || []).reduce((sum, i) => sum + (i.price * i.qty), 0),
            status: 'Paid',
            order_date: new Date().toISOString(),
            delivery_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
        };

        // Store for reference
        paymentOrders[orderId] = order;

        console.log(`✅ Order ${orderId} | ${order.customer_name} | ₹${order.total} | Payment: ${razorpay_payment_id}`);

        res.json({
            success: true,
            order_id: orderId,
            message: `Order ${orderId} placed and paid successfully`,
            data: order
        });

    } catch (err) {
        console.error('Payment verification error:', err.message);
        res.status(500).json({ success: false, error: 'Payment verification failed' });
    }
});

// ─── GET /api/payments/:orderId ──────────────────────
// Get payment details for an order
router.get('/payments/:orderId', (req, res) => {
    const order = paymentOrders[req.params.orderId];
    if (!order) {
        return res.status(404).json({ success: false, error: 'Payment record not found' });
    }
    res.json({ success: true, data: order });
});

module.exports = router;
