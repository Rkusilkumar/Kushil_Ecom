import React, { useState, useEffect } from 'react';
import { useAdmin } from '../../context/AdminContext';

export default function AdminCustomers() {
    const { adminFetch } = useAdmin();
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    useEffect(() => {
        adminFetch('/admin/customers')
            .then(res => { if (res.success) setCustomers(res.data); })
            .catch(() => {})
            .finally(() => setLoading(false));
    }, [adminFetch]);

    const filtered = customers.filter(c =>
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.phone.includes(search) ||
        c.email.toLowerCase().includes(search.toLowerCase())
    );

    const totalRevenue = customers.reduce((s, c) => s + c.totalSpent, 0);

    if (loading) return <div className="adm-page"><div className="adm-loading">Loading customers...</div></div>;

    return (
        <div className="adm-page">
            <div className="adm-page-header">
                <div>
                    <h1 className="adm-page-title">Customers</h1>
                    <p className="adm-page-sub">{customers.length} customers · ₹{totalRevenue.toLocaleString('en-IN')} total revenue</p>
                </div>
            </div>

            <div className="adm-toolbar">
                <div className="adm-search-box">
                    <span className="adm-search-icon">⌕</span>
                    <input
                        type="text"
                        className="adm-search-input"
                        placeholder="Search by name, phone, email..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                    {search && <button className="adm-search-clear" onClick={() => setSearch('')}>✕</button>}
                </div>
            </div>

            {customers.length > 0 ? (
                <>
                    {/* Customer Stats */}
                    <div className="adm-stats-grid adm-stats-3">
                        <div className="adm-stat-card">
                            <div className="adm-stat-icon">◉</div>
                            <div className="adm-stat-info">
                                <span className="adm-stat-value">{customers.length}</span>
                                <span className="adm-stat-label">Total Customers</span>
                            </div>
                        </div>
                        <div className="adm-stat-card">
                            <div className="adm-stat-icon">₹</div>
                            <div className="adm-stat-info">
                                <span className="adm-stat-value">₹{totalRevenue.toLocaleString('en-IN')}</span>
                                <span className="adm-stat-label">Total Revenue</span>
                            </div>
                        </div>
                        <div className="adm-stat-card">
                            <div className="adm-stat-icon">◎</div>
                            <div className="adm-stat-info">
                                <span className="adm-stat-value">₹{customers.length > 0 ? Math.round(totalRevenue / customers.length).toLocaleString('en-IN') : 0}</span>
                                <span className="adm-stat-label">Avg Customer Value</span>
                            </div>
                        </div>
                    </div>

                    {/* Customer Table */}
                    <div className="adm-card">
                        <div className="adm-table-wrap">
                            <table className="adm-table">
                                <thead>
                                    <tr>
                                        <th>Customer</th>
                                        <th>Phone</th>
                                        <th>Email</th>
                                        <th>Orders</th>
                                        <th>Total Spent</th>
                                        <th>Avg Order</th>
                                        <th>Last Order</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filtered.map((c, i) => (
                                        <tr key={i}>
                                            <td>
                                                <div className="adm-customer-cell">
                                                    <div className="adm-customer-avatar">{c.name.charAt(0).toUpperCase()}</div>
                                                    <strong>{c.name}</strong>
                                                </div>
                                            </td>
                                            <td>{c.phone}</td>
                                            <td className="adm-text-muted">{c.email || '—'}</td>
                                            <td><span className="adm-tag">{c.totalOrders} orders</span></td>
                                            <td><strong>₹{c.totalSpent.toLocaleString('en-IN')}</strong></td>
                                            <td>₹{Math.round(c.avgOrderValue).toLocaleString('en-IN')}</td>
                                            <td className="adm-text-muted">
                                                {c.lastOrder ? new Date(c.lastOrder).toLocaleDateString('en-IN') : '—'}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        {filtered.length === 0 && (
                            <div className="adm-empty-state">
                                <span className="adm-empty-icon">◉</span>
                                <p>No customers match your search</p>
                            </div>
                        )}
                    </div>
                </>
            ) : (
                <div className="adm-card">
                    <div className="adm-empty-state">
                        <span className="adm-empty-icon">◉</span>
                        <h3>No customers yet</h3>
                        <p>Customers will appear here once they start placing orders in your store.</p>
                    </div>
                </div>
            )}
        </div>
    );
}
