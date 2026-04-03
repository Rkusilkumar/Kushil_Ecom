import React from 'react';
import { Link } from 'react-router-dom';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { toast } from 'react-toastify';
import { resolveProductImage } from '../utils/productImages';

function WishlistPage() {
    const { wishlistItems, removeFromWishlist } = useWishlist();
    const { addToCart } = useCart();

    const handleMoveToCart = (item) => {
        addToCart(item, 1);
        removeFromWishlist(item.item_code);
        toast.success(`Moved to cart`);
    };

    if (wishlistItems.length === 0) {
        return (
            <div className="container">
                <div className="empty-state">
                    <div className="empty-icon">♡</div>
                    <h3>Your wishlist is empty</h3>
                    <p>Save items you love to buy them later.</p>
                    <Link to="/" className="btn-primary" style={{ marginTop: 12 }}>Explore Products</Link>
                </div>
            </div>
        );
    }

    return (
        <div className="container">
            <h2 className="page-title">
                My Wishlist
                <span style={{ fontSize: '.82rem', fontWeight: 400, color: 'var(--text-muted)' }}>
                    ({wishlistItems.length} item{wishlistItems.length > 1 ? 's' : ''})
                </span>
            </h2>

            <div className="wishlist-grid">
                {wishlistItems.map((item, i) => {
                    const discPct = item.mrp ? Math.round(((item.mrp - item.price) / item.mrp) * 100) : 0;
                    const imgSrc = resolveProductImage(item);
                    return (
                        <div key={item.item_code} className="wishlist-card" style={{ animationDelay: `${i * .05}s` }}>
                            <button
                                className="wishlist-remove-btn"
                                onClick={() => removeFromWishlist(item.item_code)}
                                title="Remove from wishlist"
                            >
                                ×
                            </button>

                            <Link to={`/product/${item.item_code}`} className="wishlist-card-link">
                                <div className="wishlist-card-image">
                                    <img src={imgSrc} alt={item.item_name} />
                                    {!item.in_stock && (
                                        <div className="out-of-stock-overlay">
                                            <span>Sold Out</span>
                                        </div>
                                    )}
                                </div>

                                <div className="wishlist-card-info">
                                    <span className="product-category">{item.brand || item.item_group}</span>
                                    <h3 className="product-name">{item.item_name}</h3>
                                    <div className="product-price">
                                        <span className="price-symbol">₹</span>
                                        <span className="price-value">{item.price.toLocaleString('en-IN')}</span>
                                        {item.mrp && item.mrp > item.price && (
                                            <>
                                                <span className="price-original">₹{item.mrp.toLocaleString('en-IN')}</span>
                                                <span className="price-discount">{discPct}% off</span>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </Link>

                            <button
                                className={`wishlist-move-btn ${!item.in_stock ? 'disabled' : ''}`}
                                onClick={() => handleMoveToCart(item)}
                                disabled={!item.in_stock}
                            >
                                {item.in_stock ? 'Move to Cart' : 'Out of Stock'}
                            </button>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

export default WishlistPage;
