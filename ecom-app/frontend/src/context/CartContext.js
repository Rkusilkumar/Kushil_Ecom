import React, { createContext, useContext, useState, useCallback } from 'react';

const CartContext = createContext();

export function CartProvider({ children }) {
    const [cartItems, setCartItems] = useState([]);

    const addToCart = useCallback((product, qty = 1) => {
        setCartItems(prev => {
            const existing = prev.find(i => i.item_code === product.item_code);
            if (existing) {
                return prev.map(i =>
                    i.item_code === product.item_code
                        ? { ...i, qty: i.qty + qty }
                        : i
                );
            }
            return [...prev, { ...product, qty }];
        });
    }, []);

    const removeFromCart = useCallback((itemCode) => {
        setCartItems(prev => prev.filter(i => i.item_code !== itemCode));
    }, []);

    const updateQty = useCallback((itemCode, qty) => {
        if (qty <= 0) {
            setCartItems(prev => prev.filter(i => i.item_code !== itemCode));
            return;
        }
        setCartItems(prev =>
            prev.map(i =>
                i.item_code === itemCode ? { ...i, qty } : i
            )
        );
    }, []);

    const clearCart = useCallback(() => {
        setCartItems([]);
    }, []);

    const cartTotal = cartItems.reduce((sum, i) => sum + (i.price * i.qty), 0);
    const cartCount = cartItems.reduce((sum, i) => sum + i.qty, 0);

    return (
        <CartContext.Provider value={{
            cartItems,
            cartCount,
            cartTotal,
            addToCart,
            removeFromCart,
            updateQty,
            clearCart
        }}>
            {children}
        </CartContext.Provider>
    );
}

export function useCart() {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error('useCart must be used within CartProvider');
    }
    return context;
}
