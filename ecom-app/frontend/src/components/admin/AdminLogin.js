import React, { useState } from 'react';
import { useAdmin } from '../../context/AdminContext';
import { useNavigate } from 'react-router-dom';

export default function AdminLogin() {
    const { login } = useAdmin();
    const navigate = useNavigate();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const result = await login(username, password);
            if (result.success) {
                navigate('/admin');
            } else {
                setError(result.error || 'Login failed');
            }
        } catch {
            setError('Network error. Is the backend running?');
        }
        setLoading(false);
    };

    return (
        <div className="adm-login-page">
            <div className="adm-login-card">
                <div className="adm-login-header">
                    <div className="adm-login-logo">
                        <span className="adm-login-logo-icon">K</span>
                        <div>
                            <div className="adm-login-brand">Kushil Ecom</div>
                            <div className="adm-login-sub">Admin Portal</div>
                        </div>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="adm-login-form">
                    <h2 className="adm-login-title">Welcome back</h2>
                    <p className="adm-login-desc">Sign in to manage your store</p>

                    {error && <div className="adm-login-error">{error}</div>}

                    <div className="adm-field">
                        <label className="adm-label">Username</label>
                        <input
                            type="text"
                            className="adm-input"
                            placeholder="Enter username"
                            value={username}
                            onChange={e => setUsername(e.target.value)}
                            required
                            autoFocus
                        />
                    </div>

                    <div className="adm-field">
                        <label className="adm-label">Password</label>
                        <input
                            type="password"
                            className="adm-input"
                            placeholder="Enter password"
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    <button type="submit" className="adm-btn adm-btn-primary adm-btn-full" disabled={loading}>
                        {loading ? (
                            <span className="adm-btn-loading">
                                <span className="adm-spinner" />
                                Signing in...
                            </span>
                        ) : 'Sign In'}
                    </button>

                    <div className="adm-login-hint">
                        Default: <strong>admin</strong> / <strong>admin123</strong>
                    </div>
                </form>
            </div>
        </div>
    );
}
