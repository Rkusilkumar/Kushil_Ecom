import React, { useState, useEffect, useCallback } from 'react';
import { useAdmin } from '../../context/AdminContext';
import { toast } from 'react-toastify';

const STATUSES = ['all', 'Confirmed', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'];
const STATUS_FLOW = ['Confirmed', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered'];

export default function AdminOrders() {
    const { adminFetch } = useAdmin();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState('all');
    const [search, setSearch] = useState('');
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [updating, setUpdating] = useState(null);

    const fetchOrders = useCallback(async () => {
        setLoading(true);
        const params = new URLSearchParams();
        if (statusFilter !== 'all') params.set('status', statusFilter);
        if (search) params.set('search', search);
        const res = await adminFetch(`/admin/orders?${params.toString()}`);
        if (res.success) setOrders(res.data);
        setLoading(false);
    }, [adminFetch, statusFilter, search]);

    useEffect(() => { fetchOrders(); }, [fetchOrders]);

    const updateStatus = async (orderId, newStatus) => {
        setUpdating(orderId);
        try {
            const res = await adminFetch(`/admin/orders/${orderId}/status`, {
                method: 'PATCH',
                body: JSON.stringify({ status: newStatus })
            });
            if (res.success) {
                toast.success(`Order ${orderId} → ${newStatus}`);
                fetchOrders();
                if (selectedOrder?.order_id === orderId) {
                    setSelectedOrder(res.data);
                }
            } else {
                toast.error(res.error || 'Update failed');
            }
        } catch {
            toast.error('Network error');
        }
        setUpdating(null);
    };

    const getNextStatus = (current) => {
        const idx = STATUS_FLOW.indexOf(current);
        if (idx >= 0 && idx < STATUS_FLOW.length - 1) return STATUS_FLOW[idx + 1];
        return null;
    };

    if (loading) return <div className="adm-page"><div className="adm-loading">Loading orders...</div></div>;

    return (
        <div className="adm-page">
            <div className="adm-page-header">
                <div>
                    <h1 className="adm-page-title">Orders</h1>
                    <p className="adm-page-sub">{orders.length} orders</p>
                </div>
            </div>

            {/* Filters */}
            <div className="adm-toolbar">
                <div className="adm-search-box">
                    <span className="adm-search-icon">⌕</span>
                    <input
                        type="text"
                        className="adm-search-input"
                        placeholder="Search by order ID, customer, phone..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                    {search && <button className="adm-search-clear" onClick={() => setSearch('')}>✕</button>}
                </div>
                <div className="adm-filter-tabs">
                    {STATUSES.map(s => (
                        <button
                            key={s}
                            className={`adm-filter-tab ${statusFilter === s ? 'adm-filter-active' : ''}`}
                            onClick={() => setStatusFilter(s)}
                        >
                            {s === 'all' ? 'All' : s}
                        </button>
                    ))}
                </div>
            </div>

            {/* Orders Table */}
            <div className="adm-card">
                <div className="adm-table-wrap">
                    <table className="adm-table">
                        <thead>
                            <tr>
                                <th>Order ID</th>
                                <th>Customer</th>
                                <th>Items</th>
                                <th>Amount</th>
                                <th>Payment</th>
                                <th>Status</th>
                                <th>Date</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {orders.map(o => {
                                const next = getNextStatus(o.status);
                                return (
                                    <tr key={o.order_id} className={selectedOrder?.order_id === o.order_id ? 'adm-row-selected' : ''}>
                                        <td>
                                            <button className="adm-link" onClick={() => setSelectedOrder(o)}>
                                                <strong>{o.order_id}</strong>
                                            </button>
                                        </td>
                                        <td>
                                            <div>{o.customer_name}</div>
                                            <div className="adm-text-muted adm-text-sm">{o.phone}</div>
                                        </td>
                                        <td>{o.items?.length || 0} items</td>
                                        <td><strong>₹{(o.total || 0).toLocaleString('en-IN')}</strong></td>
                                        <td>
                                            <div className="adm-pay-info">
                                                <span className={`adm-pay-badge adm-pay-${o.payment_status?.toLowerCase()}`}>
                                                    {o.payment_status}
                                                </span>
                                                <span className="adm-text-muted adm-text-sm">{o.payment_method}</span>
                                            </div>
                                        </td>
                                        <td>
                                            <span className={`adm-status-badge adm-status-${o.status?.toLowerCase().replace(/\s+/g, '-')}`}>
                                                {o.status}
                                            </span>
                                        </td>
                                        <td className="adm-text-muted">{new Date(o.order_date).toLocaleDateString('en-IN')}</td>
                                        <td>
                                            <div className="adm-actions">
                                                {next && o.status !== 'Cancelled' && (
                                                    <button
                                                        className="adm-btn adm-btn-sm adm-btn-primary"
                                                        onClick={() => updateStatus(o.order_id, next)}
                                                        disabled={updating === o.order_id}
                                                    >
                                                        {updating === o.order_id ? '...' : `→ ${next}`}
                                                    </button>
                                                )}
                                                {o.status !== 'Delivered' && o.status !== 'Cancelled' && (
                                                    <button
                                                        className="adm-btn adm-btn-sm adm-btn-danger-ghost"
                                                        onClick={() => updateStatus(o.order_id, 'Cancelled')}
                                                        disabled={updating === o.order_id}
                                                    >
                                                        Cancel
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
                {orders.length === 0 && (
                    <div className="adm-empty-state">
                        <span className="adm-empty-icon">◳</span>
                        <p>{search || statusFilter !== 'all' ? 'No orders match your filters' : 'No orders yet'}</p>
                    </div>
                )}
            </div>

            {/* Order Detail Modal */}
            {selectedOrder && (
                <div className="adm-modal-overlay" onClick={() => setSelectedOrder(null)}>
                    <div className="adm-modal adm-modal-lg" onClick={e => e.stopPropagation()}>
                        <div className="adm-modal-header">
                            <h2>Order {selectedOrder.order_id}</h2>
                            <button className="adm-modal-close" onClick={() => setSelectedOrder(null)}>✕</button>
                        </div>
                        <div className="adm-modal-body">
                            <div className="adm-order-detail-grid">
                                <div className="adm-detail-section">
                                    <h4>Customer Details</h4>
                                    <div className="adm-detail-row"><span>Name</span><span>{selectedOrder.customer_name}</span></div>
                                    <div className="adm-detail-row"><span>Phone</span><span>{selectedOrder.phone}</span></div>
                                    <div className="adm-detail-row"><span>Email</span><span>{selectedOrder.email || '—'}</span></div>
                                    <div className="adm-detail-row"><span>Address</span><span>{selectedOrder.address || '—'}</span></div>
                                </div>
                                <div className="adm-detail-section">
                                    <h4>Order Info</h4>
                                    <div className="adm-detail-row"><span>Status</span>
                                        <span className={`adm-status-badge adm-status-${selectedOrder.status?.toLowerCase().replace(/\s+/g, '-')}`}>
                                            {selectedOrder.status}
                                        </span>
                                    </div>
                                    <div className="adm-detail-row"><span>Payment</span><span>{selectedOrder.payment_method} ({selectedOrder.payment_status})</span></div>
                                    <div className="adm-detail-row"><span>Total</span><strong>₹{(selectedOrder.total || 0).toLocaleString('en-IN')}</strong></div>
                                    <div className="adm-detail-row"><span>Date</span><span>{new Date(selectedOrder.order_date).toLocaleString('en-IN')}</span></div>
                                    {selectedOrder.delivery_date && (
                                        <div className="adm-detail-row"><span>Est. Delivery</span><span>{selectedOrder.delivery_date}</span></div>
                                    )}
                                </div>
                            </div>

                            <h4 style={{ margin: '20px 0 10px' }}>Items</h4>
                            <div className="adm-table-wrap">
                                <table className="adm-table">
                                    <thead>
                                        <tr><th>Item</th><th>Qty</th><th>Rate</th><th>Amount</th></tr>
                                    </thead>
                                    <tbody>
                                        {selectedOrder.items?.map((item, i) => (
                                            <tr key={i}>
                                                <td>{item.item_name} <code className="adm-code">{item.item_code}</code></td>
                                                <td>{item.qty}</td>
                                                <td>₹{(item.rate || 0).toLocaleString('en-IN')}</td>
                                                <td>₹{(item.amount || 0).toLocaleString('en-IN')}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {selectedOrder.tracking && selectedOrder.tracking.length > 0 && (
                                <>
                                    <h4 style={{ margin: '20px 0 10px' }}>Order Timeline</h4>
                                    <div className="adm-timeline">
                                        {selectedOrder.tracking.map((t, i) => (
                                            <div key={i} className="adm-timeline-item">
                                                <div className="adm-timeline-dot" />
                                                <div className="adm-timeline-content">
                                                    <strong>{t.status}</strong>
                                                    <span className="adm-text-muted adm-text-sm">{t.message}</span>
                                                    <span className="adm-text-muted adm-text-sm">
                                                        {new Date(t.timestamp).toLocaleString('en-IN')}
                                                    </span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
