import React, { useState, useEffect, useCallback } from 'react';
import { useAdmin } from '../../context/AdminContext';
import { toast } from 'react-toastify';

const EMPTY_PRODUCT = {
    item_code: '', item_name: '', description: '', item_group: 'Groceries',
    image: '', price: '', mrp: '', stock_qty: '', brand: '', weight: '', uom: 'Nos'
};

const CATEGORIES = ['Groceries', 'Electronics', 'Books', 'Mobiles'];

export default function AdminProducts() {
    const { adminFetch } = useAdmin();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editProduct, setEditProduct] = useState(null);
    const [form, setForm] = useState(EMPTY_PRODUCT);
    const [saving, setSaving] = useState(false);
    const [deleteConfirm, setDeleteConfirm] = useState(null);

    const fetchProducts = useCallback(async () => {
        setLoading(true);
        const res = await adminFetch('/admin/products');
        if (res.success) setProducts(res.data);
        setLoading(false);
    }, [adminFetch]);

    useEffect(() => { fetchProducts(); }, [fetchProducts]);

    const filtered = products.filter(p =>
        p.item_name.toLowerCase().includes(search.toLowerCase()) ||
        p.item_code.toLowerCase().includes(search.toLowerCase()) ||
        p.item_group.toLowerCase().includes(search.toLowerCase()) ||
        (p.brand && p.brand.toLowerCase().includes(search.toLowerCase()))
    );

    const openAdd = () => {
        setEditProduct(null);
        setForm(EMPTY_PRODUCT);
        setShowModal(true);
    };

    const openEdit = (product) => {
        setEditProduct(product);
        setForm({
            item_code: product.item_code,
            item_name: product.item_name,
            description: product.description || '',
            item_group: product.item_group || 'Groceries',
            image: product.image || '',
            price: product.price || '',
            mrp: product.mrp || '',
            stock_qty: product.stock_qty ?? '',
            brand: product.brand || '',
            weight: product.weight || '',
            uom: product.uom || 'Nos'
        });
        setShowModal(true);
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const payload = {
                ...form,
                price: Number(form.price),
                mrp: Number(form.mrp) || Number(form.price),
                stock_qty: Number(form.stock_qty) || 0,
                weight: Number(form.weight) || 0,
                in_stock: Number(form.stock_qty) > 0
            };

            let res;
            if (editProduct) {
                res = await adminFetch(`/admin/products/${editProduct.item_code}`, {
                    method: 'PUT',
                    body: JSON.stringify(payload)
                });
            } else {
                res = await adminFetch('/admin/products', {
                    method: 'POST',
                    body: JSON.stringify(payload)
                });
            }

            if (res.success) {
                toast.success(editProduct ? 'Product updated!' : 'Product added!');
                setShowModal(false);
                fetchProducts();
            } else {
                toast.error(res.error || 'Failed to save product');
            }
        } catch {
            toast.error('Network error');
        }
        setSaving(false);
    };

    const handleDelete = async (itemCode) => {
        try {
            const res = await adminFetch(`/admin/products/${itemCode}`, { method: 'DELETE' });
            if (res.success) {
                toast.success('Product deleted');
                setDeleteConfirm(null);
                fetchProducts();
            } else {
                toast.error(res.error || 'Delete failed');
            }
        } catch {
            toast.error('Network error');
        }
    };

    const updateField = (field, value) => setForm(f => ({ ...f, [field]: value }));

    if (loading) return <div className="adm-page"><div className="adm-loading">Loading products...</div></div>;

    return (
        <div className="adm-page">
            <div className="adm-page-header">
                <div>
                    <h1 className="adm-page-title">Products</h1>
                    <p className="adm-page-sub">{products.length} products in catalog</p>
                </div>
                <button className="adm-btn adm-btn-primary" onClick={openAdd}>
                    + Add Product
                </button>
            </div>

            {/* Search */}
            <div className="adm-toolbar">
                <div className="adm-search-box">
                    <span className="adm-search-icon">⌕</span>
                    <input
                        type="text"
                        className="adm-search-input"
                        placeholder="Search products by name, code, category, brand..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                    {search && <button className="adm-search-clear" onClick={() => setSearch('')}>✕</button>}
                </div>
                <div className="adm-toolbar-info">
                    Showing {filtered.length} of {products.length}
                </div>
            </div>

            {/* Products Table */}
            <div className="adm-card">
                <div className="adm-table-wrap">
                    <table className="adm-table">
                        <thead>
                            <tr>
                                <th>Product</th>
                                <th>Code</th>
                                <th>Category</th>
                                <th>Price</th>
                                <th>MRP</th>
                                <th>Stock</th>
                                <th>Rating</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map(p => (
                                <tr key={p.item_code}>
                                    <td>
                                        <div className="adm-product-cell">
                                            <img src={p.image} alt="" className="adm-product-thumb" onError={e => e.target.style.display = 'none'} />
                                            <div>
                                                <strong>{p.item_name}</strong>
                                                {p.brand && <span className="adm-product-brand">{p.brand}</span>}
                                            </div>
                                        </div>
                                    </td>
                                    <td><code className="adm-code">{p.item_code}</code></td>
                                    <td><span className="adm-tag">{p.item_group}</span></td>
                                    <td>₹{p.price.toLocaleString('en-IN')}</td>
                                    <td className="adm-text-muted">₹{(p.mrp || p.price).toLocaleString('en-IN')}</td>
                                    <td>
                                        <span className={`adm-stock-badge ${p.stock_qty > 10 ? 'adm-stock-in' : p.stock_qty > 0 ? 'adm-stock-low' : 'adm-stock-out'}`}>
                                            {p.stock_qty > 0 ? `${p.stock_qty} qty` : 'Out of Stock'}
                                        </span>
                                    </td>
                                    <td>★ {p.rating || '—'}</td>
                                    <td>
                                        <div className="adm-actions">
                                            <button className="adm-btn adm-btn-sm adm-btn-ghost" onClick={() => openEdit(p)} title="Edit">
                                                ✎
                                            </button>
                                            <button
                                                className="adm-btn adm-btn-sm adm-btn-danger-ghost"
                                                onClick={() => setDeleteConfirm(p.item_code)}
                                                title="Delete"
                                            >
                                                ✕
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {filtered.length === 0 && (
                    <div className="adm-empty-state">
                        <span className="adm-empty-icon">▦</span>
                        <p>{search ? 'No products match your search' : 'No products in catalog'}</p>
                    </div>
                )}
            </div>

            {/* Add/Edit Modal */}
            {showModal && (
                <div className="adm-modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="adm-modal" onClick={e => e.stopPropagation()}>
                        <div className="adm-modal-header">
                            <h2>{editProduct ? 'Edit Product' : 'Add New Product'}</h2>
                            <button className="adm-modal-close" onClick={() => setShowModal(false)}>✕</button>
                        </div>
                        <form onSubmit={handleSave} className="adm-modal-body">
                            <div className="adm-form-grid">
                                <div className="adm-field">
                                    <label className="adm-label">Item Code *</label>
                                    <input className="adm-input" value={form.item_code} onChange={e => updateField('item_code', e.target.value)} required disabled={!!editProduct} placeholder="e.g. FG-ITEM-001" />
                                </div>
                                <div className="adm-field">
                                    <label className="adm-label">Item Name *</label>
                                    <input className="adm-input" value={form.item_name} onChange={e => updateField('item_name', e.target.value)} required placeholder="Product name" />
                                </div>
                                <div className="adm-field">
                                    <label className="adm-label">Category</label>
                                    <select className="adm-input" value={form.item_group} onChange={e => updateField('item_group', e.target.value)}>
                                        {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                                    </select>
                                </div>
                                <div className="adm-field">
                                    <label className="adm-label">Brand</label>
                                    <input className="adm-input" value={form.brand} onChange={e => updateField('brand', e.target.value)} placeholder="Brand name" />
                                </div>
                                <div className="adm-field">
                                    <label className="adm-label">Price (₹) *</label>
                                    <input className="adm-input" type="number" value={form.price} onChange={e => updateField('price', e.target.value)} required min="0" placeholder="Selling price" />
                                </div>
                                <div className="adm-field">
                                    <label className="adm-label">MRP (₹)</label>
                                    <input className="adm-input" type="number" value={form.mrp} onChange={e => updateField('mrp', e.target.value)} min="0" placeholder="Original price" />
                                </div>
                                <div className="adm-field">
                                    <label className="adm-label">Stock Qty</label>
                                    <input className="adm-input" type="number" value={form.stock_qty} onChange={e => updateField('stock_qty', e.target.value)} min="0" placeholder="0" />
                                </div>
                                <div className="adm-field">
                                    <label className="adm-label">Weight (kg)</label>
                                    <input className="adm-input" type="number" value={form.weight} onChange={e => updateField('weight', e.target.value)} min="0" step="0.1" placeholder="0" />
                                </div>
                                <div className="adm-field adm-field-full">
                                    <label className="adm-label">Image URL</label>
                                    <input className="adm-input" value={form.image} onChange={e => updateField('image', e.target.value)} placeholder="https://..." />
                                </div>
                                <div className="adm-field adm-field-full">
                                    <label className="adm-label">Description</label>
                                    <textarea className="adm-input adm-textarea" value={form.description} onChange={e => updateField('description', e.target.value)} rows={3} placeholder="Product description..." />
                                </div>
                            </div>
                            <div className="adm-modal-actions">
                                <button type="button" className="adm-btn adm-btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="adm-btn adm-btn-primary" disabled={saving}>
                                    {saving ? 'Saving...' : editProduct ? 'Update Product' : 'Add Product'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Confirmation */}
            {deleteConfirm && (
                <div className="adm-modal-overlay" onClick={() => setDeleteConfirm(null)}>
                    <div className="adm-modal adm-modal-sm" onClick={e => e.stopPropagation()}>
                        <div className="adm-modal-header">
                            <h2>Delete Product</h2>
                            <button className="adm-modal-close" onClick={() => setDeleteConfirm(null)}>✕</button>
                        </div>
                        <div className="adm-modal-body">
                            <p>Are you sure you want to delete <strong>{deleteConfirm}</strong>? This action cannot be undone.</p>
                        </div>
                        <div className="adm-modal-actions">
                            <button className="adm-btn adm-btn-ghost" onClick={() => setDeleteConfirm(null)}>Cancel</button>
                            <button className="adm-btn adm-btn-danger" onClick={() => handleDelete(deleteConfirm)}>Delete Product</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
