import React from 'react';
import { useParams, Link } from 'react-router-dom';

function OrderSuccess() {
    const { orderId } = useParams();

    return (
        <div className="container">
            <div className="order-success">
                <div className="success-icon">✓</div>
                <h1>Order Confirmed</h1>
                <p className="order-id">Order ID: <strong>{orderId}</strong></p>
                <p className="success-message">
                    Your order has been placed and payment confirmed. You will receive tracking details via email and SMS.
                </p>

                <div className="success-details">
                    <div className="detail-box">
                        <span className="detail-label">Delivery</span>
                        <span className="detail-value">5–7 Business Days</span>
                    </div>
                    <div className="detail-box">
                        <span className="detail-label">Payment</span>
                        <span className="detail-value status-paid">Paid</span>
                    </div>
                    <div className="detail-box">
                        <span className="detail-label">Status</span>
                        <span className="detail-value status-confirmed">Confirmed</span>
                    </div>
                </div>

                <div className="success-actions">
                    <Link to={`/track-order`} className="btn-primary btn-accent" style={{ marginTop: 8 }}>Track Order</Link>
                    <Link to="/" className="btn-outline" style={{ marginTop: 8 }}>Continue Shopping</Link>
                </div>
            </div>
        </div>
    );
}

export default OrderSuccess;
