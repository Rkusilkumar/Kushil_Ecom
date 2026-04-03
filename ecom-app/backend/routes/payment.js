const express = require('express');
const router = express.Router();

let Razorpay;
let razorpayInstance;

try {
    Razorpay = require('razorpay');
    razorpayInstance = new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID || '',
        key_secret: process.env.RAZORPAY_KEY_SECRET || ''
    });
} catch (e) {
    console.log('⚠ Razorpay package not installed. Run: npm install razorpay');
}

const crypto = require('crypto');

// POST /api/payment/create-order — Create Razorpay order
router.post('/payment/create-order', async (req, res) => {
    try {
        const { amount } = req.body;

        if (!amount || amount <= 0) {
            return res.status(400).json({ success: false, error: 'Invalid amount' });
        }

        // If Razorpay is not configured, return mock order for testing
        if (!razorpayInstance || !process.env.RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID === 'rzp_test_XXXXXXXXXXXXXXX') {
            console.log('💳 Mock Razorpay order created for ₹' + amount);
            return res.json({
                success: true,
                key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_XXXXXXXXXXXXXXX',
                order: {
                    id: 'order_mock_' + Date.now(),
                    amount: Math.round(amount * 100), // paise
                    currency: 'INR'
                },
                mock: true
            });
        }

        // Create real Razorpay order
        const options = {
            amount: Math.round(amount * 100), // amount in paise
            currency: 'INR',
            receipt: 'rcpt_' + Date.now(),
            payment_capture: 1 // auto capture
        };

        const order = await razorpayInstance.orders.create(options);

        console.log('💳 Razorpay order created:', order.id, '| ₹' + amount);

        res.json({
            success: true,
            key_id: process.env.RAZORPAY_KEY_ID,
            order: {
                id: order.id,
                amount: order.amount,
                currency: order.currency
            }
        });

    } catch (err) {
        console.error('Razorpay order error:', err.message);
        res.status(500).json({ success: false, error: 'Failed to create payment order: ' + err.message });
    }
});

// POST /api/payment/verify — Verify Razorpay payment signature
router.post('/payment/verify', (req, res) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
            return res.status(400).json({ success: false, error: 'Missing payment details' });
        }

        const secret = process.env.RAZORPAY_KEY_SECRET;

        if (!secret || secret === 'your_razorpay_key_secret') {
            // Mock mode — accept all payments
            return res.json({ success: true, verified: true, mock: true });
        }

        // Verify signature
        const body = razorpay_order_id + '|' + razorpay_payment_id;
        const expectedSignature = crypto
            .createHmac('sha256', secret)
            .update(body)
            .digest('hex');

        const isValid = expectedSignature === razorpay_signature;

        if (isValid) {
            console.log('✅ Payment verified:', razorpay_payment_id);
            res.json({ success: true, verified: true });
        } else {
            console.log('❌ Payment verification failed');
            res.status(400).json({ success: false, error: 'Payment verification failed' });
        }

    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

module.exports = router;
