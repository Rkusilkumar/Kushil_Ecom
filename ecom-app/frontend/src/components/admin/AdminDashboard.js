import React, { useState, useEffect } from 'react';
import { useAdmin } from '../../context/AdminContext';
import { useNavigate } from 'react-router-dom';

function MiniBarChart({ data, height = 120 }) {
    if (!data || data.length === 0) return null;
    const max = Math.max(...data.map(d => d.value), 1);
    return (
        <div className="adm-chart" style={{ height }}>
            <div className="adm-chart-bars">
                {data.map((d, i) => (
                    <div key={i} className="adm-chart-col">
                        <div className="adm-chart-bar-wrap">
                            <div
                                className="adm-chart-bar"
                                style={{ height: `${(d.value / max) * 100}%` }}
                                title={`${d.label}: ${d.display || d.value}`}
                            />
                        </div>
                        <span className="adm-chart-label">{d.label}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}

function DonutChart({ segments, size = 140 }) {
    if (!segments || segments.length === 0) return null;
    const total = segments.reduce((s, seg) => s + seg.value, 0);
    if (total === 0) return null;
    const radius = 50;
    const circumference = 2 * Math.PI * radius;
    let offset = 0;

    return (
        <div className="adm-donut-wrap">
            <svg width={size} height={size} viewBox="0 0 120 120">
                {segments.map((seg, i) => {
                    const pct = seg.value / total;
                    const dash = pct * circumference;
                    const gap = circumference - dash;
                    const el = (
                        <circle
                            key={i}
                            cx="60" cy="60" r={radius}
                            fill="none"
                            stroke={seg.color}
                            strokeWidth="16"
                            strokeDasharray={`${dash} ${gap}`}
                            strokeDashoffset={-offset}
                            style={{ transition: 'all .6s ease' }}
                        />
                    );
                    offset += dash;
                    return el;
                })}
                <text x="60" y="56" textAnchor="middle" className="adm-donut-total">{total}</text>
                <text x="60" y="72" textAnchor="middle" className="adm-donut-label">Total</text>
            </svg>
            <div className="adm-donut-legend">
                {segments.map((seg, i) => (
                    <div key={i} className="adm-donut-legend-item">
                        <span className="adm-donut-dot" style={{ background: seg.color }} />
                        <span>{seg.label}</span>
                        <span className="adm-donut-val">{seg.value}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default function AdminDashboard() {
    const { adminFetch } = useAdmin();
    const navigate = useNavigate();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        adminFetch('/admin/dashboard')
            .then(res => { if (res.success) setData(res.data); })
            .catch(() => {})
            .finally(() => setLoading(false));
    }, [adminFetch]);

    if (loading) return <div className="adm-page"><div className="adm-loading">Loading dashboard...</div></div>;
    if (!data) return <div className="adm-page"><div className="adm-empty">Failed to load dashboard data</div></div>;

    const { stats, statusBreakdown, categoryBreakdown, topProducts, recentOrders, dailyRevenue } = data;

    const statusColors = {
        'Confirmed': '#3498db', 'Packed': '#9b59b6', 'Shipped': '#f39c12',
        'Out for Delivery': '#e67e22', 'Delivered': '#1a7a4c', 'Cancelled': '#c0392b'
    };

    const statusSegments = Object.entries(statusBreakdown).map(([label, value]) => ({
        label, value, color: statusColors[label] || '#999'
    }));

    const categoryColors = ['#c8572d', '#3498db', '#1a7a4c', '#9b59b6', '#f39c12', '#e74c3c'];
    const categoryData = Object.entries(categoryBreakdown).map(([label, d], i) => ({
        label: label.length > 8 ? label.slice(0, 8) + '..' : label,
        value: d.count,
        display: `${d.count} products`,
        color: categoryColors[i % categoryColors.length]
    }));

    const revenueData = dailyRevenue.map(d => ({
        label: d.day,
        value: d.revenue,
        display: `₹${d.revenue.toLocaleString('en-IN')}`
    }));

    return (
        <div className="adm-page">
            <div className="adm-page-header">
                <div>
                    <h1 className="adm-page-title">Dashboard</h1>
                    <p className="adm-page-sub">Overview of your store performance</p>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="adm-stats-grid">
                <div className="adm-stat-card adm-stat-revenue" onClick={() => navigate('/admin/orders')}>
                    <div className="adm-stat-icon">₹</div>
                    <div className="adm-stat-info">
                        <span className="adm-stat-value">₹{stats.totalRevenue.toLocaleString('en-IN')}</span>
                        <span className="adm-stat-label">Total Revenue</span>
                    </div>
                </div>
                <div className="adm-stat-card adm-stat-orders" onClick={() => navigate('/admin/orders')}>
                    <div className="adm-stat-icon">◳</div>
                    <div className="adm-stat-info">
                        <span className="adm-stat-value">{stats.totalOrders}</span>
                        <span className="adm-stat-label">Total Orders</span>
                    </div>
                </div>
                <div className="adm-stat-card adm-stat-products" onClick={() => navigate('/admin/products')}>
                    <div className="adm-stat-icon">▦</div>
                    <div className="adm-stat-info">
                        <span className="adm-stat-value">{stats.totalProducts}</span>
                        <span className="adm-stat-label">Products</span>
                    </div>
                </div>
                <div className="adm-stat-card adm-stat-customers" onClick={() => navigate('/admin/customers')}>
                    <div className="adm-stat-icon">◉</div>
                    <div className="adm-stat-info">
                        <span className="adm-stat-value">{stats.totalCustomers}</span>
                        <span className="adm-stat-label">Customers</span>
                    </div>
                </div>
            </div>

            {/* Secondary Stats */}
            <div className="adm-stats-row">
                <div className="adm-mini-stat">
                    <span className="adm-mini-dot adm-dot-green" />
                    <span>{stats.inStockProducts} In Stock</span>
                </div>
                <div className="adm-mini-stat">
                    <span className="adm-mini-dot adm-dot-red" />
                    <span>{stats.outOfStockProducts} Out of Stock</span>
                </div>
                <div className="adm-mini-stat">
                    <span className="adm-mini-dot adm-dot-yellow" />
                    <span>{stats.lowStockProducts} Low Stock</span>
                </div>
                <div className="adm-mini-stat">
                    <span>Inventory Value: <strong>₹{stats.totalInventoryValue.toLocaleString('en-IN')}</strong></span>
                </div>
                <div className="adm-mini-stat">
                    <span>Avg Order: <strong>₹{Math.round(stats.avgOrderValue).toLocaleString('en-IN')}</strong></span>
                </div>
            </div>

            {/* Charts Row */}
            <div className="adm-grid-2">
                <div className="adm-card">
                    <h3 className="adm-card-title">Revenue — Last 7 Days</h3>
                    {revenueData.some(d => d.value > 0) ? (
                        <MiniBarChart data={revenueData} height={160} />
                    ) : (
                        <div className="adm-empty-chart">No revenue data yet. Place some orders to see stats.</div>
                    )}
                </div>
                <div className="adm-card">
                    <h3 className="adm-card-title">Order Status</h3>
                    {statusSegments.length > 0 ? (
                        <DonutChart segments={statusSegments} />
                    ) : (
                        <div className="adm-empty-chart">No orders yet</div>
                    )}
                </div>
            </div>

            {/* Products by Category + Top Products */}
            <div className="adm-grid-2">
                <div className="adm-card">
                    <h3 className="adm-card-title">Products by Category</h3>
                    <MiniBarChart data={categoryData} height={140} />
                </div>
                <div className="adm-card">
                    <h3 className="adm-card-title">Top Rated Products</h3>
                    <div className="adm-top-list">
                        {topProducts.map((p, i) => (
                            <div key={p.item_code} className="adm-top-item">
                                <span className="adm-top-rank">#{i + 1}</span>
                                <img src={p.image} alt="" className="adm-top-img" onError={e => e.target.style.display = 'none'} />
                                <div className="adm-top-info">
                                    <span className="adm-top-name">{p.item_name}</span>
                                    <span className="adm-top-meta">₹{p.price.toLocaleString('en-IN')} · ★ {p.rating}</span>
                                </div>
                                <span className={`adm-stock-badge ${p.in_stock ? 'adm-stock-in' : 'adm-stock-out'}`}>
                                    {p.stock_qty} qty
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Recent Orders */}
            <div className="adm-card">
                <div className="adm-card-header">
                    <h3 className="adm-card-title">Recent Orders</h3>
                    <button className="adm-btn adm-btn-ghost" onClick={() => navigate('/admin/orders')}>
                        View All →
                    </button>
                </div>
                {recentOrders.length > 0 ? (
                    <div className="adm-table-wrap">
                        <table className="adm-table">
                            <thead>
                                <tr>
                                    <th>Order ID</th>
                                    <th>Customer</th>
                                    <th>Amount</th>
                                    <th>Payment</th>
                                    <th>Status</th>
                                    <th>Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {recentOrders.map(o => (
                                    <tr key={o.order_id}>
                                        <td><strong>{o.order_id}</strong></td>
                                        <td>{o.customer_name}</td>
                                        <td>₹{(o.total || 0).toLocaleString('en-IN')}</td>
                                        <td>
                                            <span className={`adm-pay-badge adm-pay-${o.payment_status?.toLowerCase()}`}>
                                                {o.payment_status}
                                            </span>
                                        </td>
                                        <td>
                                            <span className={`adm-status-badge adm-status-${o.status?.toLowerCase().replace(/\s+/g, '-')}`}>
                                                {o.status}
                                            </span>
                                        </td>
                                        <td>{new Date(o.order_date).toLocaleDateString('en-IN')}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="adm-empty-state">
                        <span className="adm-empty-icon">◳</span>
                        <p>No orders yet. Orders will appear here once customers start purchasing.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
