import React, { createContext, useContext, useState, useCallback } from 'react';

const WishlistContext = createContext();

export function WishlistProvider({ children }) {
    const [wishlistItems, setWishlistItems] = useState([]);

    const addToWishlist = useCallback((product) => {
        setWishlistItems(prev => {
            if (prev.find(i => i.item_code === product.item_code)) return prev;
            return [...prev, { ...product, added_at: new Date().toISOString() }];
        });
    }, []);

    const removeFromWishlist = useCallback((itemCode) => {
        setWishlistItems(prev => prev.filter(i => i.item_code !== itemCode));
    }, []);

    const toggleWishlist = useCallback((product) => {
        setWishlistItems(prev => {
            const exists = prev.find(i => i.item_code === product.item_code);
            if (exists) return prev.filter(i => i.item_code !== product.item_code);
            return [...prev, { ...product, added_at: new Date().toISOString() }];
        });
    }, []);

    const isInWishlist = useCallback((itemCode) => {
        return wishlistItems.some(i => i.item_code === itemCode);
    }, [wishlistItems]);

    const wishlistCount = wishlistItems.length;

    return (
        <WishlistContext.Provider value={{
            wishlistItems,
            wishlistCount,
            addToWishlist,
            removeFromWishlist,
            toggleWishlist,
            isInWishlist
        }}>
            {children}
        </WishlistContext.Provider>
    );
}

export function useWishlist() {
    const context = useContext(WishlistContext);
    if (!context) throw new Error('useWishlist must be used within WishlistProvider');
    return context;
}
