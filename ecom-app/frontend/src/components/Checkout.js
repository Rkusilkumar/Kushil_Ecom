import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { placeOrder } from '../hooks/useProducts';
import { toast } from 'react-toastify';
import { resolveProductImage } from '../utils/productImages';

const API_BASE = process.env.REACT_APP_API_URL || '/api';

// Load Razorpay script dynamically
function loadRazorpay() {
    return new Promise((resolve) => {
        if (window.Razorpay) return resolve(true);
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);
        document.body.appendChild(script);
    });
}

function Checkout() {
    const { cartItems, cartTotal, clearCart } = useCart();
    const navigate = useNavigate();
    const [submitting, setSubmitting] = useState(false);
    const [paymentMethod, setPaymentMethod] = useState('razorpay');

    const totalCount = cartItems.reduce((s, i) => s + i.qty, 0);
    const mrpTotal = cartItems.reduce((s, i) => s + ((i.mrp || i.price) * i.qty), 0);
    const savings = mrpTotal - cartTotal;

    const [form, setForm] = useState({ customer_name: '', email: '', phone: '', address: '', city: '', pincode: '' });
    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    useEffect(() => { loadRazorpay(); }, []);

    const validateForm = () => {
        if (!form.customer_name.trim()) { toast.error('Please enter your name'); return false; }
        if (!form.phone.trim() || form.phone.replace(/\D/g, '').length < 10) { toast.error('Please enter a valid phone number'); return false; }
        if (cartItems.length === 0) { toast.error('Cart is empty'); return false; }
        return true;
    };

    const handleRazorpayPayment = async () => {
        if (!validateForm()) return;
        setSubmitting(true);

        try {
            // Step 1: Create Razorpay order on backend
            const res = await fetch(`${API_BASE}/payment/create-order`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ amount: cartTotal })
            });
            const data = await res.json();

            if (!data.success) {
                toast.error(data.error || 'Payment initialization failed');
                setSubmitting(false);
                return;
            }

            // Step 2: Open Razorpay checkout
            const options = {
                key: data.key_id,
                amount: data.order.amount,
                currency: data.order.currency,
                name: 'Kushil Ecom',
                description: `Order — ${totalCount} item${totalCount > 1 ? 's' : ''}`,
                order_id: data.order.id,
                prefill: {
                    name: form.customer_name,
                    email: form.email,
                    contact: form.phone
                },
                theme: { color: '#111111' },
                handler: async (response) => {
                    // Step 3: On success, verify & place order
                    try {
                        const orderData = {
                            ...form,
                            payment_id: response.razorpay_payment_id,
                            order_id: response.razorpay_order_id,
                            signature: response.razorpay_signature,
                            payment_method: 'razorpay',
                            items: cartItems.map(item => ({
                                item_code: item.item_code,
                                item_name: item.item_name,
                                qty: item.qty,
                                price: item.price
                            }))
                        };

                        const result = await placeOrder(orderData);

                        if (result.success) {
                            clearCart();
                            toast.success('Payment successful! Order placed.');
                            navigate(`/order-success/${result.order_id}`);
                        } else {
                            toast.error(result.error || 'Order placement failed after payment');
                        }
                    } catch (err) {
                        toast.error('Order failed after payment. Contact support.');
                    }
                },
                modal: {
                    ondismiss: () => {
                        setSubmitting(false);
                        toast.info('Payment cancelled');
                    }
                }
            };

            const razorpay = new window.Razorpay(options);
            razorpay.on('payment.failed', (resp) => {
                setSubmitting(false);
                toast.error(`Payment failed: ${resp.error.description}`);
            });
            razorpay.open();

        } catch (err) {
            toast.error('Could not connect to payment server');
            setSubmitting(false);
        }
    };

    const handleCOD = async () => {
        if (!validateForm()) return;
        setSubmitting(true);

        try {
            const orderData = {
                ...form,
                payment_method: 'cod',
                items: cartItems.map(item => ({
                    item_code: item.item_code,
                    item_name: item.item_name,
                    qty: item.qty,
                    price: item.price
                }))
            };

            const result = await placeOrder(orderData);

            if (result.success) {
                clearCart();
                toast.success('Order placed successfully');
                navigate(`/order-success/${result.order_id}`);
            } else {
                toast.error(result.error || 'Failed to place order');
            }
        } catch (err) {
            toast.error('Order failed. Please try again.');
        }
        setSubmitting(false);
    };

    const handleSubmit = () => {
        if (paymentMethod === 'razorpay' || paymentMethod === 'emi') handleRazorpayPayment();
        else handleCOD();
    };

    if (cartItems.length === 0) {
        return (
            <div className="container">
                <div className="empty-state">
                    <div className="empty-icon">∅</div>
                    <h3>Nothing to checkout</h3>
                    <Link to="/" className="btn-primary" style={{ marginTop: 12 }}>Browse Products</Link>
                </div>
            </div>
        );
    }

    return (
        <div className="container">
            <h2 className="page-title">Checkout</h2>

            <div className="checkout-layout">
                <div>
                    {/* Address */}
                    <div className="checkout-section">
                        <div className="section-header">
                            <span className="step-num">1</span> Delivery Address
                        </div>
                        <div className="section-body">
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Full Name *</label>
                                    <input type="text" name="customer_name" value={form.customer_name} onChange={handleChange} placeholder="John Doe" />
                                </div>
                                <div className="form-group">
                                    <label>Phone *</label>
                                    <input type="tel" name="phone" value={form.phone} onChange={handleChange} placeholder="+91 98765 43210" />
                                </div>
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Email</label>
                                    <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="you@email.com" />
                                </div>
                                <div className="form-group">
                                    <label>Pincode</label>
                                    <input type="text" name="pincode" value={form.pincode} onChange={handleChange} placeholder="600001" />
                                </div>
                            </div>
                            <div className="form-group">
                                <label>City</label>
                                <input type="text" name="city" value={form.city} onChange={handleChange} placeholder="Chennai" />
                            </div>
                            <div className="form-group">
                                <label>Address *</label>
                                <textarea name="address" value={form.address} onChange={handleChange} placeholder="Full delivery address" rows="3" />
                            </div>
                        </div>
                    </div>

                    {/* Order Summary */}
                    <div className="checkout-section">
                        <div className="section-header">
                            <span className="step-num">2</span> Order Summary
                        </div>
                        <div className="checkout-items">
                            {cartItems.map(item => (
                                <div key={item.item_code} className="checkout-item">
                                    <div style={{ display: 'flex', alignItems: 'center', flex: 1, gap: 12 }}>
                                        <div className="checkout-item-thumb">
                                            <img src={resolveProductImage(item)} alt="" />
                                        </div>
                                        <div className="checkout-item-info">
                                            <span className="checkout-item-name">{item.item_name}</span>
                                            <span className="checkout-item-qty">Qty: {item.qty}</span>
                                        </div>
                                    </div>
                                    <span className="checkout-item-price">₹{(item.price * item.qty).toLocaleString('en-IN')}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Payment */}
                    <div className="checkout-section">
                        <div className="section-header">
                            <span className="step-num">3</span> Payment Method
                        </div>
                        <div className="section-body">
                            <label className="payment-option">
                                <input type="radio" name="payment" value="razorpay" checked={paymentMethod === 'razorpay'} onChange={() => setPaymentMethod('razorpay')} />
                                <div>
                                    <span className="payment-label">Pay Online (Razorpay)</span>
                                    <span className="payment-sub">UPI · Cards · Net Banking · Wallets</span>
                                </div>
                            </label>
                            <label className="payment-option">
                                <input type="radio" name="payment" value="cod" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')} />
                                <div>
                                    <span className="payment-label">Cash on Delivery</span>
                                    <span className="payment-sub">Pay when your order arrives</span>
                                </div>
                            </label>
                            <label className="payment-option">
                                <input type="radio" name="payment" value="emi" checked={paymentMethod === 'emi'} onChange={() => setPaymentMethod('emi')} />
                                <div>
                                    <span className="payment-label">EMI / Pay Later</span>
                                    <span className="payment-sub">No Cost EMI from ₹{Math.ceil(cartTotal / 3).toLocaleString('en-IN')}/mo · Simpl · LazyPay</span>
                                </div>
                            </label>
                        </div>
                    </div>
                </div>

                {/* Sidebar */}
                <div className="checkout-summary">
                    <h3>Price Details</h3>
                    <div>
                        <div className="summary-row">
                            <span>Price ({totalCount} items)</span>
                            <span>₹{mrpTotal.toLocaleString('en-IN')}</span>
                        </div>
                        {savings > 0 && (
                            <div className="summary-row">
                                <span>Discount</span>
                                <span style={{ color: 'var(--green)', fontWeight: 600 }}>− ₹{savings.toLocaleString('en-IN')}</span>
                            </div>
                        )}
                        <div className="summary-row">
                            <span>Delivery</span>
                            <span className="free-shipping">Free</span>
                        </div>
                        <div className="summary-row total">
                            <span>Total</span>
                            <span>₹{cartTotal.toLocaleString('en-IN')}</span>
                        </div>
                        {savings > 0 && <div className="summary-savings">You save ₹{savings.toLocaleString('en-IN')}</div>}
                    </div>
                    <div style={{ padding: '12px 20px 16px' }}>
                        <button
                            className={`btn-primary btn-accent btn-block btn-lg ${submitting ? 'loading' : ''}`}
                            onClick={handleSubmit}
                            disabled={submitting}
                        >
                            {submitting
                                ? 'Processing...'
                                : paymentMethod === 'razorpay'
                                    ? `Pay ₹${cartTotal.toLocaleString('en-IN')}`
                                    : paymentMethod === 'emi'
                                        ? `Pay with EMI — ₹${cartTotal.toLocaleString('en-IN')}`
                                        : `Place Order — ₹${cartTotal.toLocaleString('en-IN')}`
                            }
                        </button>
                    </div>
                    <div className="razorpay-badge">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0110 0v4" /></svg>
                        Secured by Razorpay
                    </div>
                    <p className="checkout-note">
                        Your payment information is encrypted and secure.
                    </p>
                </div>
            </div>
        </div>
    );
}

export default Checkout;
