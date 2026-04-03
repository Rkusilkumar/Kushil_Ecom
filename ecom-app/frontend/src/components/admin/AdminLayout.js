import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAdmin } from '../../context/AdminContext';

const NAV_ITEMS = [
    { path: '/admin', icon: '◫', label: 'Dashboard', end: true },
    { path: '/admin/products', icon: '▦', label: 'Products' },
    { path: '/admin/orders', icon: '◳', label: 'Orders' },
    { path: '/admin/customers', icon: '◉', label: 'Customers' },
];

export default function AdminLayout() {
    const { admin, logout } = useAdmin();
    const navigate = useNavigate();
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/admin/login');
    };

    return (
        <div className={`adm-layout ${sidebarCollapsed ? 'adm-collapsed' : ''}`}>
            {/* Sidebar */}
            <aside className="adm-sidebar">
                <div className="adm-sidebar-header">
                    <div className="adm-sidebar-brand">
                        <span className="adm-sidebar-logo">K</span>
                        {!sidebarCollapsed && <span className="adm-sidebar-name">Kushil Admin</span>}
                    </div>
                    <button className="adm-sidebar-toggle" onClick={() => setSidebarCollapsed(!sidebarCollapsed)}>
                        {sidebarCollapsed ? '▸' : '◂'}
                    </button>
                </div>

                <nav className="adm-sidebar-nav">
                    {NAV_ITEMS.map(item => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            end={item.end}
                            className={({ isActive }) => `adm-nav-item ${isActive ? 'adm-nav-active' : ''}`}
                            title={item.label}
                        >
                            <span className="adm-nav-icon">{item.icon}</span>
                            {!sidebarCollapsed && <span className="adm-nav-label">{item.label}</span>}
                        </NavLink>
                    ))}
                </nav>

                <div className="adm-sidebar-footer">
                    <NavLink to="/" className="adm-nav-item adm-nav-store" title="View Store">
                        <span className="adm-nav-icon">↗</span>
                        {!sidebarCollapsed && <span className="adm-nav-label">View Store</span>}
                    </NavLink>
                    <button className="adm-nav-item adm-nav-logout" onClick={handleLogout} title="Logout">
                        <span className="adm-nav-icon">⏻</span>
                        {!sidebarCollapsed && <span className="adm-nav-label">Logout</span>}
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <div className="adm-main">
                <header className="adm-topbar">
                    <div className="adm-topbar-left">
                        <button className="adm-mobile-toggle" onClick={() => setSidebarCollapsed(!sidebarCollapsed)}>
                            ☰
                        </button>
                    </div>
                    <div className="adm-topbar-right">
                        <div className="adm-topbar-user">
                            <div className="adm-avatar">{admin?.avatar || 'A'}</div>
                            <div className="adm-user-info">
                                <span className="adm-user-name">{admin?.name || 'Admin'}</span>
                                <span className="adm-user-role">{admin?.role || 'Administrator'}</span>
                            </div>
                        </div>
                    </div>
                </header>

                <div className="adm-content">
                    <Outlet />
                </div>
            </div>
        </div>
    );
}
