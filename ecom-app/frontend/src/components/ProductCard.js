import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { toast } from 'react-toastify';
import { resolveProductImage } from '../utils/productImages';

function ProductCard({ product, index = 0 }) {
    const { addToCart } = useCart();
    const { toggleWishlist, isInWishlist } = useWishlist();
    const [adding, setAdding] = useState(false);
    const wishlisted = isInWishlist(product.item_code);

    const discPct = product.mrp ? Math.round(((product.mrp - product.price) / product.mrp) * 100) : 0;
    const imgSrc = resolveProductImage(product);

    const handleAddToCart = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!product.in_stock) return;

        setAdding(true);
        addToCart(product, 1);
        toast.success(`Added to cart`);
        setTimeout(() => setAdding(false), 600);
    };

    return (
        <div
            className="product-card"
            style={{ animation: `enter .4s ease ${index * 0.05}s both` }}
        >
            <Link to={`/product/${product.item_code}`} className="product-card-link">
                <div className="product-image-wrap">
                    <button
                        className={`wishlist-heart ${wishlisted ? 'active' : ''}`}
                        onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            toggleWishlist(product);
                            toast.success(wishlisted ? 'Removed from wishlist' : 'Added to wishlist');
                        }}
                        title={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                    >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill={wishlisted ? 'var(--red)' : 'none'} stroke={wishlisted ? 'var(--red)' : 'currentColor'} strokeWidth="2">
                            <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
                        </svg>
                    </button>
                    <img
                        src={imgSrc}
                        alt={product.item_name}
                        className="product-image"
                        loading="lazy"
                    />

                    {!product.in_stock && (
                        <div className="out-of-stock-overlay">
                            <span>Sold Out</span>
                        </div>
                    )}

                    {product.in_stock && product.stock_qty <= 5 && product.stock_qty > 0 && (
                        <div className="low-stock-badge">Only {product.stock_qty} left</div>
                    )}
                </div>

                <div className="product-info">
                    <span className="product-category">{product.brand || product.item_group}</span>
                    <h3 className="product-name">{product.item_name}</h3>

                    <div className="product-bottom">
                        <div>
                            <div className="product-price">
                                <span className="price-symbol">₹</span>
                                <span className="price-value">{product.price.toLocaleString('en-IN')}</span>
                                {product.mrp && product.mrp > product.price && (
                                    <>
                                        <span className="price-original">₹{product.mrp.toLocaleString('en-IN')}</span>
                                        <span className="price-discount">{discPct}% off</span>
                                    </>
                                )}
                            </div>
                        </div>
                        <div className={`stock-indicator ${product.in_stock ? 'in-stock' : 'no-stock'}`}>
                            <span className="stock-dot"></span>
                            {product.in_stock ? 'In Stock' : 'Unavailable'}
                        </div>
                    </div>
                </div>
            </Link>

            <button
                className={`add-to-cart-btn ${adding ? 'adding' : ''} ${!product.in_stock ? 'disabled' : ''}`}
                onClick={handleAddToCart}
                disabled={!product.in_stock}
            >
                {adding ? 'Added ✓' : product.in_stock ? 'Add to Cart' : 'Sold Out'}
            </button>
        </div>
    );
}

export default ProductCard;
