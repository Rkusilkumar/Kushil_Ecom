const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
const productRoutes = require('./routes/products');
const orderRoutes = require('./routes/orders');
const paymentRoutes = require('./routes/payment');
const reviewRoutes = require('./routes/reviews');
const adminRoutes = require('./routes/admin');

app.use('/api', productRoutes);
app.use('/api', orderRoutes);
app.use('/api', paymentRoutes);
app.use('/api', reviewRoutes);
app.use('/api', adminRoutes);

// Health check
app.get('/api/health', (req, res) => {
    res.json({
        status: 'running',
        mode: 'Standalone E-commerce',
        razorpay: process.env.RAZORPAY_KEY_ID ? 'configured' : 'not configured',
        timestamp: new Date().toISOString()
    });
});

app.listen(PORT, () => {
    console.log(`\n  Kushil Ecom Backend`);
    console.log(`  -------------------`);
    console.log(`  Server:    http://localhost:${PORT}`);
    console.log(`  Mode:      Standalone E-commerce`);
    console.log(`  Razorpay:  ${process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_ID !== 'rzp_test_XXXXXXXXXXXXXXX' ? 'Configured' : 'Test Mode'}`);
    console.log(`  API:       http://localhost:${PORT}/api/products`);
    console.log(`  Admin:     http://localhost:3000/admin/login\n`);
});
