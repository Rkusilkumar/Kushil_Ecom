import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const AdminContext = createContext();
const API_BASE = process.env.REACT_APP_API_URL || '/api';

export function AdminProvider({ children }) {
    const [admin, setAdmin] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('admin_token'));
    const [loading, setLoading] = useState(true);

    const logout = useCallback(() => {
        if (token) {
            fetch(`${API_BASE}/admin/logout`, {
                method: 'POST',
                headers: { 'x-admin-token': token }
            }).catch(() => {});
        }
        setAdmin(null);
        setToken(null);
        localStorage.removeItem('admin_token');
    }, [token]);

    useEffect(() => {
        if (!token) { setLoading(false); return; }
        fetch(`${API_BASE}/admin/me`, { headers: { 'x-admin-token': token } })
            .then(r => r.json())
            .then(data => {
                if (data.success) setAdmin(data.admin);
                else logout();
            })
            .catch(() => logout())
            .finally(() => setLoading(false));
    }, [token, logout]);

    const login = async (username, password) => {
        const res = await fetch(`${API_BASE}/admin/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        const data = await res.json();
        if (data.success) {
            setToken(data.token);
            setAdmin(data.admin);
            localStorage.setItem('admin_token', data.token);
        }
        return data;
    };

    const adminFetch = useCallback(async (url, options = {}) => {
        const headers = { ...options.headers, 'x-admin-token': token };
        if (options.body && typeof options.body === 'string') {
            headers['Content-Type'] = 'application/json';
        }
        const res = await fetch(`${API_BASE}${url}`, { ...options, headers });
        const data = await res.json();
        if (res.status === 401) logout();
        return data;
    }, [token, logout]);

    return (
        <AdminContext.Provider value={{ admin, token, loading, login, logout, adminFetch }}>
            {children}
        </AdminContext.Provider>
    );
}

export function useAdmin() {
    const ctx = useContext(AdminContext);
    if (!ctx) throw new Error('useAdmin must be within AdminProvider');
    return ctx;
}
