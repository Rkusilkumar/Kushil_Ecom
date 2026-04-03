import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

function Header() {
    const { cartCount, cartTotal } = useCart();
    const { wishlistCount } = useWishlist();
    const [searchTerm, setSearchTerm] = useState('');
    const navigate = useNavigate();

    const handleSearch = (e) => {
        e.preventDefault();
        if (searchTerm.trim()) {
            navigate(`/?search=${encodeURIComponent(searchTerm.trim())}`);
        }
    };

    return (
        <header className="header">
            <div className="announce-bar">
                Free shipping on orders over ₹999 &nbsp;·&nbsp; 30-day easy returns &nbsp;·&nbsp; Secure checkout powered by Razorpay
            </div>
            <div className="container header-inner">
                <Link to="/" className="logo">
                    <span className="logo-mark">K</span>
                    <span className="logo-text">Kushil</span>
                    <span className="logo-dot"></span>
                </Link>

                <form className="search-bar" onSubmit={handleSearch}>
                    <input
                        type="text"
                        placeholder="Search products..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <button type="submit" className="search-btn">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                            <circle cx="11" cy="11" r="8" />
                            <path d="m21 21-4.35-4.35" />
                        </svg>
                    </button>
                </form>

                <nav className="header-nav">
                    <Link to="/" className="nav-link">Home</Link>
                    <Link to="/track-order" className="nav-link">Track Order</Link>
                    <Link to="/wishlist" className="wishlist-link">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                            <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
                        </svg>
                        {wishlistCount > 0 && <span className="wishlist-badge">{wishlistCount}</span>}
                    </Link>
                    <Link to="/cart" className="cart-link">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                            <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
                            <line x1="3" y1="6" x2="21" y2="6" />
                            <path d="M16 10a4 4 0 01-8 0" />
                        </svg>
                        Cart
                        {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
                        {cartTotal > 0 && <span className="cart-total-header">₹{cartTotal.toLocaleString('en-IN')}</span>}
                    </Link>
                </nav>
            </div>
        </header>
    );
}

export default Header;
