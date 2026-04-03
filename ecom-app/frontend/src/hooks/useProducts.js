import { useState, useEffect, useCallback } from 'react';

const API_BASE = process.env.REACT_APP_API_URL || '/api';

export function useProducts(filters = {}) {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchProducts = useCallback(async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (filters.category) params.set('category', filters.category);
            if (filters.search) params.set('search', filters.search);
            if (filters.sort) params.set('sort', filters.sort);
            if (filters.in_stock) params.set('in_stock', 'true');
            if (filters.brand) params.set('brand', filters.brand);
            if (filters.price_min) params.set('price_min', filters.price_min);
            if (filters.price_max) params.set('price_max', filters.price_max);
            if (filters.min_rating) params.set('min_rating', filters.min_rating);

            const url = `${API_BASE}/products${params.toString() ? '?' + params.toString() : ''}`;
            const res = await fetch(url);
            const data = await res.json();

            if (data.success) {
                setProducts(data.data);
                setError(null);
            } else {
                setError(data.error);
            }
        } catch (err) {
            setError('Failed to load products. Make sure backend is running on port 3001.');
        }
        setLoading(false);
    }, [filters.category, filters.search, filters.sort, filters.in_stock, filters.brand, filters.price_min, filters.price_max, filters.min_rating]);

    useEffect(() => {
        fetchProducts();
    }, [fetchProducts]);

    return { products, loading, error, refetch: fetchProducts };
}

export function useProduct(itemCode) {
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!itemCode) return;
        fetch(`${API_BASE}/products/${itemCode}`)
            .then(res => res.json())
            .then(data => {
                if (data.success) setProduct(data.data);
                setLoading(false);
            })
            .catch(() => setLoading(false));
    }, [itemCode]);

    return { product, loading };
}

export function useCategories() {
    const PRIMARY_CATEGORIES = [
        'Grocery',
        'Fashion',
        'Mobiles',
        'Electronics',
        'Toys',
        'Food & Healthy',
        'Sports',
    ];

    const [categories, setCategories] = useState(['All', ...PRIMARY_CATEGORIES]);

    useEffect(() => {
        fetch(`${API_BASE}/categories`)
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    const apiCats = Array.isArray(data.data) ? data.data : [];
                    const seen = new Set();

                    const merged = ['All', ...PRIMARY_CATEGORIES, ...apiCats]
                        .map(c => (typeof c === 'string' ? c.trim() : ''))
                        .filter(Boolean)
                        .filter(c => {
                            const key = c.toLowerCase();
                            if (seen.has(key)) return false;
                            seen.add(key);
                            return true;
                        });

                    setCategories(merged);
                }
            })
            .catch(() => {});
    }, []);

    return categories;
}

export async function placeOrder(orderData) {
    const res = await fetch(`${API_BASE}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData)
    });
    return res.json();
}
