import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useProduct } from '../hooks/useProducts';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { toast } from 'react-toastify';
import ReviewSection from './ReviewSection';
import EMICalculator from './EMICalculator';
import { resolveProductImage } from '../utils/productImages';

function ProductDetail() {
    const { itemCode } = useParams();
    const { product, loading } = useProduct(itemCode);
    const { addToCart } = useCart();
    const { toggleWishlist, isInWishlist } = useWishlist();
    const navigate = useNavigate();
    const [qty, setQty] = useState(1);
    const imgSrc = resolveProductImage(product);

    if (loading) {
        return (
            <div className="container">
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40, padding: '40px 0' }}>
                    <div className="skeleton-img" style={{ aspectRatio: 1, borderRadius: 12 }} />
                    <div><div className="skeleton-text" /><div className="skeleton-text short" /><div className="skeleton-text" /></div>
                </div>
            </div>
        );
    }

    if (!product) {
        return (
            <div className="container">
                <div className="empty-state">
                    <div className="empty-icon">?</div>
                    <h3>Product not found</h3>
                    <Link to="/" className="btn-primary" style={{ marginTop: 16 }}>Back to Shop</Link>
                </div>
            </div>
        );
    }

    const discPct = product.mrp ? Math.round(((product.mrp - product.price) / product.mrp) * 100) : 0;

    const handleAddToCart = () => {
        addToCart(product, qty);
        toast.success(`${qty}× ${product.item_name} added`);
    };

    const handleBuyNow = () => {
        addToCart(product, qty);
        navigate('/checkout');
    };

    return (
        <div className="container">
            <div className="breadcrumb">
                <Link to="/">Home</Link>
                <span className="breadcrumb-sep">›</span>
                <span>{product.item_group}</span>
                <span className="breadcrumb-sep">›</span>
                <span>{product.item_name}</span>
            </div>

            <div className="product-detail">
                <div className="detail-image-section">
                    <div className="detail-main-image">
                        <img src={imgSrc} alt={product.item_name} className="detail-image" />
                    </div>
                    <div className="detail-actions-row">
                        <button className="btn-add-cart" onClick={handleAddToCart} disabled={!product.in_stock}>
                            {product.in_stock ? 'Add to Cart' : 'Out of Stock'}
                        </button>
                        <button className="btn-buy-now" onClick={handleBuyNow} disabled={!product.in_stock}>
                            Buy Now
                        </button>
                        <button
                            className={`btn-wishlist-detail ${isInWishlist(product.item_code) ? 'active' : ''}`}
                            onClick={() => {
                                toggleWishlist(product);
                                toast.success(isInWishlist(product.item_code) ? 'Removed from wishlist' : 'Added to wishlist');
                            }}
                        >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill={isInWishlist(product.item_code) ? 'var(--red)' : 'none'} stroke={isInWishlist(product.item_code) ? 'var(--red)' : 'currentColor'} strokeWidth="2">
                                <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
                            </svg>
                        </button>
                    </div>
                </div>

                <div className="detail-info-section">
                    {product.brand && <div className="detail-brand">{product.brand}</div>}
                    <h1 className="detail-title">{product.item_name}</h1>

                    <div className="detail-rating-row">
                        {product.rating && <span className="detail-rating-badge">{product.rating} ★</span>}
                        {product.reviews && (
                            <span style={{ fontSize: '.82rem', color: 'var(--text-secondary)' }}>
                                {product.reviews.toLocaleString()} ratings
                            </span>
                        )}
                        <span className="detail-assured">✓ Quality Assured</span>
                    </div>

                    <div className="detail-price-row">
                        <span className="price-big">₹{product.price.toLocaleString('en-IN')}</span>
                        {product.mrp && product.mrp > product.price && (
                            <>
                                <span className="price-mrp">₹{product.mrp.toLocaleString('en-IN')}</span>
                                <span className="price-off">{discPct}% off</span>
                            </>
                        )}
                    </div>

                    <div className="offers-box">
                        <h4>Available Offers</h4>
                        <div className="offer-item"><span className="offer-tag">Bank</span> 10% off on HDFC Credit Card, up to ₹1,500</div>
                        <div className="offer-item"><span className="offer-tag">Deal</span> Extra ₹{Math.round(product.price * 0.05)} off on this product</div>
                        <div className="offer-item"><span className="offer-tag">Free</span> Free delivery on this order</div>
                    </div>

                    <div className="delivery-row">
                        <div className="delivery-card">
                            <span className="delivery-card-icon">↗</span>
                            <div className="delivery-card-title">Free Delivery</div>
                            <div className="delivery-card-sub">5–7 business days</div>
                        </div>
                        <div className="delivery-card">
                            <span className="delivery-card-icon">↺</span>
                            <div className="delivery-card-title">Easy Returns</div>
                            <div className="delivery-card-sub">30-day policy</div>
                        </div>
                        <div className="delivery-card">
                            <span className="delivery-card-icon">◈</span>
                            <div className="delivery-card-title">Secure Payment</div>
                            <div className="delivery-card-sub">Razorpay</div>
                        </div>
                    </div>

                    <div className={`detail-stock ${product.in_stock ? 'in-stock' : 'no-stock'}`}>
                        <span className="stock-dot"></span>
                        {product.in_stock ? `${product.stock_qty} units available` : 'Currently out of stock'}
                    </div>

                    {product.in_stock && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 14, margin: '12px 0 16px' }}>
                            <span style={{ fontSize: '.85rem', fontWeight: 600 }}>Qty</span>
                            <div className="qty-selector">
                                <button className="qty-btn" onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
                                <span className="qty-value">{qty}</span>
                                <button className="qty-btn" onClick={() => setQty(Math.min(product.stock_qty, qty + 1))}>+</button>
                            </div>
                            {product.stock_qty <= 10 && (
                                <span style={{ fontSize: '.78rem', color: 'var(--red)', fontWeight: 600 }}>
                                    Only {product.stock_qty} left
                                </span>
                            )}
                        </div>
                    )}

                    <EMICalculator price={product.price} />

                    <p className="detail-description">{product.description}</p>

                    <div className="detail-meta">
                        <div className="meta-item">
                            <span className="meta-label">Item Code</span>
                            <span className="meta-value">{product.item_code}</span>
                        </div>
                        {product.uom && <div className="meta-item"><span className="meta-label">UOM</span><span className="meta-value">{product.uom}</span></div>}
                        {product.brand && <div className="meta-item"><span className="meta-label">Brand</span><span className="meta-value">{product.brand}</span></div>}
                        {product.weight > 0 && <div className="meta-item"><span className="meta-label">Weight</span><span className="meta-value">{product.weight} kg</span></div>}
                    </div>

                    <div className="detail-seller">
                        <div>
                            <div className="detail-seller-label">Sold by</div>
                            <div className="detail-seller-name">{product.seller || 'Kushil Ecom Store'}</div>
                        </div>
                    </div>
                </div>
            </div>

            <ReviewSection itemCode={product.item_code} productName={product.item_name} />
        </div>
    );
}

export default ProductDetail;
