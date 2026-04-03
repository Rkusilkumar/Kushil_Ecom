import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';

const API_BASE = process.env.REACT_APP_API_URL || '/api';

const STATUS_STEPS = [
    { key: 'confirmed', label: 'Order Confirmed', icon: '✓', desc: 'Your order has been placed' },
    { key: 'packed', label: 'Packed', icon: '📦', desc: 'Your items are being packed' },
    { key: 'shipped', label: 'Shipped', icon: '🚚', desc: 'Your order is on the way' },
    { key: 'out_for_delivery', label: 'Out for Delivery', icon: '🏍', desc: 'Arriving today' },
    { key: 'delivered', label: 'Delivered', icon: '🏠', desc: 'Order delivered' },
];

function OrderTracking() {
    const [orderId, setOrderId] = useState('');
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleTrack = async () => {
        if (!orderId.trim()) {
            toast.error('Please enter an order ID');
            return;
        }

        setLoading(true);
        setError(null);
        setOrder(null);

        try {
            const res = await fetch(`${API_BASE}/orders/${orderId.trim()}`);
            const data = await res.json();

            if (data.success) {
                setOrder(data.data);
            } else {
                setError('Order not found. Please check your order ID.');
            }
        } catch (err) {
            setError('Could not connect to server. Please try again.');
        }
        setLoading(false);
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter') handleTrack();
    };

    // Determine current step index based on order status
    const getStepIndex = (status) => {
        const statusMap = {
            'Confirmed': 0,
            'Packed': 1,
            'Shipped': 2,
            'Out for Delivery': 3,
            'Delivered': 4,
            'Cancelled': -1
        };
        return statusMap[status] ?? 0;
    };

    return (
        <div className="container">
            <h2 className="page-title">Track Your Order</h2>

            <div className="tracking-search-card">
                <div className="tracking-search-inner">
                    <div className="tracking-icon-big">📍</div>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: 4 }}>Enter Order ID</h3>
                    <p style={{ fontSize: '.84rem', color: 'var(--text-secondary)', marginBottom: 20 }}>
                        Track your order status in real time
                    </p>
                    <div className="tracking-search-row">
                        <input
                            type="text"
                            className="tracking-input"
                            placeholder="e.g. SO-1001"
                            value={orderId}
                            onChange={(e) => setOrderId(e.target.value)}
                            onKeyPress={handleKeyPress}
                        />
                        <button
                            className={`btn-primary btn-accent ${loading ? 'loading' : ''}`}
                            onClick={handleTrack}
                            disabled={loading}
                        >
                            {loading ? 'Tracking...' : 'Track Order'}
                        </button>
                    </div>
                </div>
            </div>

            {error && (
                <div className="tracking-error" style={{ animation: 'enter .3s ease both' }}>
                    <div className="error-icon" style={{ fontSize: '1.5rem', marginBottom: 8 }}>!</div>
                    <p>{error}</p>
                </div>
            )}

            {order && (
                <div className="tracking-result" style={{ animation: 'enter .4s ease both' }}>
                    {/* Order Header */}
                    <div className="tracking-order-header">
                        <div>
                            <div className="tracking-order-id">Order {order.order_id}</div>
                            <div className="tracking-order-date">
                                Placed on {new Date(order.order_date).toLocaleDateString('en-IN', {
                                    day: 'numeric', month: 'long', year: 'numeric'
                                })}
                            </div>
                        </div>
                        <div className="tracking-order-total">₹{order.total.toLocaleString('en-IN')}</div>
                    </div>

                    {/* Status Timeline */}
                    {order.status !== 'Cancelled' ? (
                        <div className="tracking-timeline">
                            {STATUS_STEPS.map((step, idx) => {
                                const currentIdx = getStepIndex(order.status);
                                const isCompleted = idx <= currentIdx;
                                const isCurrent = idx === currentIdx;

                                return (
                                    <div
                                        key={step.key}
                                        className={`timeline-step ${isCompleted ? 'completed' : ''} ${isCurrent ? 'current' : ''}`}
                                    >
                                        <div className="timeline-dot-col">
                                            <div className="timeline-dot">
                                                {isCompleted ? '✓' : step.icon}
                                            </div>
                                            {idx < STATUS_STEPS.length - 1 && (
                                                <div className={`timeline-line ${idx < currentIdx ? 'filled' : ''}`} />
                                            )}
                                        </div>
                                        <div className="timeline-content">
                                            <div className="timeline-label">{step.label}</div>
                                            <div className="timeline-desc">{step.desc}</div>
                                            {isCurrent && (
                                                <div className="timeline-current-badge">Current Status</div>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="tracking-cancelled">
                            <span className="cancelled-badge">Cancelled</span>
                            <p>This order has been cancelled.</p>
                        </div>
                    )}

                    {/* Delivery Info */}
                    <div className="tracking-delivery-info">
                        <div className="tracking-info-card">
                            <div className="tracking-info-label">Delivery By</div>
                            <div className="tracking-info-value">
                                {order.delivery_date
                                    ? new Date(order.delivery_date).toLocaleDateString('en-IN', {
                                        day: 'numeric', month: 'long', year: 'numeric'
                                    })
                                    : '5–7 business days'
                                }
                            </div>
                        </div>
                        <div className="tracking-info-card">
                            <div className="tracking-info-label">Payment</div>
                            <div className="tracking-info-value">
                                {order.payment_method === 'razorpay' ? 'Paid Online' : 'Cash on Delivery'}
                                {order.payment_status === 'Paid' && (
                                    <span style={{ color: 'var(--green)', marginLeft: 6 }}>✓</span>
                                )}
                            </div>
                        </div>
                        <div className="tracking-info-card">
                            <div className="tracking-info-label">Ship To</div>
                            <div className="tracking-info-value">{order.customer_name}</div>
                        </div>
                    </div>

                    {/* Order Items */}
                    <div className="tracking-items">
                        <h4 style={{ fontSize: '.78rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 12 }}>
                            Items in this Order
                        </h4>
                        {order.items.map((item, i) => (
                            <div key={i} className="tracking-item">
                                <div className="tracking-item-info">
                                    <span className="tracking-item-name">{item.item_name}</span>
                                    <span className="tracking-item-qty">Qty: {item.qty} × ₹{item.rate.toLocaleString('en-IN')}</span>
                                </div>
                                <span className="tracking-item-amount">₹{item.amount.toLocaleString('en-IN')}</span>
                            </div>
                        ))}
                    </div>

                    <div style={{ padding: '16px 24px', textAlign: 'center' }}>
                        <Link to="/" className="btn-outline" style={{ marginRight: 10 }}>Continue Shopping</Link>
                    </div>
                </div>
            )}
        </div>
    );
}

export default OrderTracking;
