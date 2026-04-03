import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { resolveProductImage } from '../utils/productImages';

function CartPage() {
    const { cartItems, cartTotal, updateQty, removeFromCart } = useCart();
    const totalCount = cartItems.reduce((s, i) => s + i.qty, 0);
    const mrpTotal = cartItems.reduce((s, i) => s + ((i.mrp || i.price) * i.qty), 0);
    const savings = mrpTotal - cartTotal;

    if (cartItems.length === 0) {
        return (
            <div className="container">
                <div className="empty-state">
                    <div className="empty-icon">∅</div>
                    <h3>Your cart is empty</h3>
                    <p>Browse our collection and add items to get started.</p>
                    <Link to="/" className="btn-primary" style={{ marginTop: 12 }}>Continue Shopping</Link>
                </div>
            </div>
        );
    }

    return (
        <div className="container">
            <h2 className="page-title">Cart <span style={{ fontSize: '.82rem', fontWeight: 400, color: 'var(--text-muted)' }}>({totalCount} items)</span></h2>

            <div className="cart-layout">
                <div className="cart-items">
                    {cartItems.map((item, i) => {
                        const disc = item.mrp ? Math.round(((item.mrp - item.price) / item.mrp) * 100) : 0;
                        const imgSrc = resolveProductImage(item);
                        return (
                            <div key={item.item_code} className="cart-item" style={{ animationDelay: `${i * .06}s` }}>
                                <Link to={`/product/${item.item_code}`} className="cart-item-image">
                                    <img src={imgSrc} alt={item.item_name} />
                                </Link>

                                <div className="cart-item-info">
                                    <Link to={`/product/${item.item_code}`} className="cart-item-name">{item.item_name}</Link>
                                    <span className="cart-item-code">Seller: {item.seller || 'Kushil Ecom Store'}</span>

                                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 12 }}>
                                        <span style={{ fontSize: '1.05rem', fontWeight: 700 }}>₹{item.price.toLocaleString('en-IN')}</span>
                                        {item.mrp && item.mrp > item.price && (
                                            <>
                                                <span style={{ fontSize: '.8rem', color: 'var(--text-muted)', textDecoration: 'line-through' }}>₹{item.mrp.toLocaleString('en-IN')}</span>
                                                <span style={{ fontSize: '.78rem', fontWeight: 600, color: 'var(--green)' }}>{disc}% off</span>
                                            </>
                                        )}
                                    </div>

                                    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                                        <div className="qty-selector">
                                            <button className="qty-btn" onClick={() => updateQty(item.item_code, item.qty - 1)}>−</button>
                                            <span className="qty-value">{item.qty}</span>
                                            <button className="qty-btn" onClick={() => updateQty(item.item_code, item.qty + 1)}>+</button>
                                        </div>
                                        <button className="cart-item-remove" onClick={() => removeFromCart(item.item_code)}>Remove</button>
                                    </div>
                                </div>

                                <div className="cart-item-total">₹{(item.price * item.qty).toLocaleString('en-IN')}</div>
                            </div>
                        );
                    })}

                    <div style={{ padding: '16px 20px', display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid var(--border)' }}>
                        <Link to="/checkout" className="btn-primary btn-accent btn-lg">Proceed to Checkout</Link>
                    </div>
                </div>

                <div className="cart-summary">
                    <h3>Price Details</h3>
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
                    {savings > 0 && <div className="summary-savings">You save ₹{savings.toLocaleString('en-IN')} on this order</div>}
                </div>
            </div>
        </div>
    );
}

export default CartPage;
