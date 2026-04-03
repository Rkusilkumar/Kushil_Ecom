import React from 'react';
import { Routes, Route, useLocation, Navigate } from 'react-router-dom';
import Header from './components/Header';
import HomeEnhanced from './components/HomeEnhanced';
import ProductDetail from './components/ProductDetail';
import CartPage from './components/CartPage';
import Checkout from './components/Checkout';
import OrderSuccess from './components/OrderSuccess';
import OrderTracking from './components/OrderTracking';
import WishlistPage from './components/WishlistPage';
import AdminLogin from './components/admin/AdminLogin';
import AdminLayout from './components/admin/AdminLayout';
import AdminDashboard from './components/admin/AdminDashboard';
import AdminProducts from './components/admin/AdminProducts';
import AdminOrders from './components/admin/AdminOrders';
import AdminCustomers from './components/admin/AdminCustomers';
import { useAdmin } from './context/AdminContext';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './styles/GlobalAnimations.css';
import './styles/AnimatedCard.css';
import './styles/Timeline.css';
import './styles/ParallaxSection.css';

function AdminRoute({ children }) {
    const { admin, loading } = useAdmin();
    if (loading) return <div className="adm-loading">Loading...</div>;
    return admin ? children : <Navigate to="/admin/login" />;
}

function App() {
    const location = useLocation();
    const isAdmin = location.pathname.startsWith('/admin');

    if (isAdmin) {
        return (
            <>
                <Routes>
                    <Route path="/admin/login" element={<AdminLogin />} />
                    <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
                        <Route index element={<AdminDashboard />} />
                        <Route path="products" element={<AdminProducts />} />
                        <Route path="orders" element={<AdminOrders />} />
                        <Route path="customers" element={<AdminCustomers />} />
                    </Route>
                </Routes>
                <ToastContainer position="bottom-right" autoClose={2500} hideProgressBar theme="dark" toastStyle={{ borderRadius: 8, fontSize: '.85rem' }} />
            </>
        );
    }

    return (
        <div className="app">
            <Header />
            <main className="main-content">
                <Routes>
                    <Route path="/" element={<HomeEnhanced />} />
                    <Route path="/product/:itemCode" element={<ProductDetail />} />
                    <Route path="/cart" element={<CartPage />} />
                    <Route path="/wishlist" element={<WishlistPage />} />
                    <Route path="/track-order" element={<OrderTracking />} />
                    <Route path="/checkout" element={<Checkout />} />
                    <Route path="/order-success/:orderId" element={<OrderSuccess />} />
                </Routes>
            </main>

            <div className="trust-bar">
                <div className="trust-bar-inner">
                    {[
                        ['✦', 'Genuine Products', '100% Authentic'],
                        ['↗', 'Free Shipping', 'On orders ₹999+'],
                        ['↺', 'Easy Returns', '30-Day Policy'],
                        ['◈', 'Secure Payments', 'Razorpay Encrypted'],
                    ].map(([icon, title, sub]) => (
                        <div key={title} className="trust-item">
                            <span className="trust-icon">{icon}</span>
                            <div>
                                <div className="trust-title">{title}</div>
                                <div className="trust-sub">{sub}</div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <footer className="footer">
                <div className="footer-grid">
                    <div className="footer-brand">
                        <div className="footer-brand-name">Kushil Ecom</div>
                        <p>Quality products delivered to your doorstep. Built for reliability, designed for trust.</p>
                    </div>
                    <div className="footer-col">
                        <h4>Company</h4>
                        <a href="/">About</a>
                        <a href="/">Careers</a>
                        <a href="/">Press</a>
                        <a href="/">Blog</a>
                    </div>
                    <div className="footer-col">
                        <h4>Support</h4>
                        <a href="/">Help Centre</a>
                        <a href="/">Returns</a>
                        <a href="/">Shipping</a>
                        <a href="/">Track Order</a>
                    </div>
                    <div className="footer-col">
                        <h4>Legal</h4>
                        <a href="/">Privacy</a>
                        <a href="/">Terms</a>
                        <a href="/">Refund Policy</a>
                        <a href="/">Cookie Policy</a>
                    </div>
                </div>
                <div className="footer-bottom">
                    <span>&copy; 2026 Kushil Ecom. All rights reserved.</span>
                    <span>Visa · Mastercard · UPI · Net Banking · Wallets</span>
                </div>
            </footer>

            <ToastContainer
                position="bottom-right"
                autoClose={2500}
                hideProgressBar
                theme="dark"
                toastStyle={{ borderRadius: 8, fontSize: '.85rem' }}
            />
        </div>
    );
}

export default App;
