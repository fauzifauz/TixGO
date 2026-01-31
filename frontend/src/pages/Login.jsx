import React, { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AuthService from '../services/AuthService';
import { LogIn, User, Lock, ArrowRight, ArrowLeft, Train } from 'lucide-react';
import { motion } from 'framer-motion';

const Login = () => {
    const [credentials, setCredentials] = useState({ username: '', password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const data = await AuthService.login(credentials.username, credentials.password);
            login(data);

            const from = location.state?.from || (data.roles.includes('ROLE_ADMIN') ? '/admin' : '/dashboard');
            navigate(from);
        } catch (err) {
            console.error(err);
            let errorMessage = 'Username atau password salah. Silakan coba lagi.';
            if (!err.response) {
                errorMessage = 'Gagal terhubung ke server. Pastikan backend (port 8080) sudah dijalankan.';
            } else if (err.response.data && err.response.data.message) {
                errorMessage = err.response.data.message;
            }
            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
            minHeight: '100vh',
            width: '100%',
            backgroundImage: 'linear-gradient(rgba(0, 31, 63, 0.8), rgba(0, 31, 63, 0.9)), url(/img/BGLANDINGPAGE.jpg)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px'
        }}>
            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                className="login-card glass"
                style={{
                    width: '100%',
                    maxWidth: '450px',
                    padding: '40px',
                    borderRadius: '24px',
                    background: 'rgba(255, 255, 255, 0.95)',
                    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
                }}
            >
                {/* Back Button */}
                <Link to="/" style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    textDecoration: 'none',
                    color: '#666',
                    fontSize: '0.9rem',
                    fontWeight: '600',
                    marginBottom: '20px',
                    transition: 'all 0.3s'
                }}
                    onMouseEnter={(e) => e.target.style.color = 'var(--primary)'}
                    onMouseLeave={(e) => e.target.style.color = '#666'}
                >
                    <ArrowLeft size={18} /> Kembali ke Beranda
                </Link>

                {/* Header */}
                <div style={{ textAlign: 'center', marginBottom: '40px' }}>
                    <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', textDecoration: 'none', marginBottom: '20px' }}>
                        <img src="/img/LOGOTIXGOO.png" alt="TixGo Logo" style={{ height: '60px' }} />
                    </Link>
                    <h2 style={{ fontSize: '1.8rem', marginBottom: '10px' }}>Selamat Datang Kembali</h2>
                    <p style={{ color: 'var(--gray)', fontSize: '0.95rem' }}>
                        Masuk untuk mengelola tiket dan perjalanan Anda.
                    </p>
                </div>

                {/* Error Message */}
                {error && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        style={{
                            background: '#ffebee',
                            color: '#c62828',
                            padding: '12px',
                            borderRadius: '12px',
                            marginBottom: '25px',
                            textAlign: 'center',
                            fontSize: '0.9rem',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '8px'
                        }}
                    >
                        <span style={{ fontSize: '1.2rem' }}>⚠️</span> {error}
                    </motion.div>
                )}

                {/* Form */}
                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '0.9rem', color: '#444' }}>
                            Username / Email
                        </label>
                        <div style={{ position: 'relative' }}>
                            <User size={20} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--primary)' }} />
                            <input
                                type="text"
                                required
                                style={{
                                    width: '100%',
                                    padding: '14px 14px 14px 50px',
                                    borderRadius: '12px',
                                    border: '2px solid #e0e0e0',
                                    background: '#f8f9fa',
                                    fontSize: '1rem',
                                    outline: 'none',
                                    transition: 'all 0.3s'
                                }}
                                onFocus={(e) => e.target.style.borderColor = 'var(--primary)'}
                                onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
                                placeholder="Masukkan username atau email"
                                value={credentials.username}
                                onChange={(e) => setCredentials({ ...credentials, username: e.target.value })}
                            />
                        </div>
                    </div>

                    <div style={{ marginBottom: '30px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                            <label style={{ fontWeight: '600', fontSize: '0.9rem', color: '#444' }}>Password</label>
                            <Link to="/forgot-password" style={{ fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 600 }}>
                                Lupa Password?
                            </Link>
                        </div>
                        <div style={{ position: 'relative' }}>
                            <Lock size={20} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--primary)' }} />
                            <input
                                type="password"
                                required
                                style={{
                                    width: '100%',
                                    padding: '14px 14px 14px 50px',
                                    borderRadius: '12px',
                                    border: '2px solid #e0e0e0',
                                    background: '#f8f9fa',
                                    fontSize: '1rem',
                                    outline: 'none',
                                    transition: 'all 0.3s'
                                }}
                                onFocus={(e) => e.target.style.borderColor = 'var(--primary)'}
                                onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
                                placeholder="Masukkan password Anda"
                                value={credentials.password}
                                onChange={(e) => setCredentials({ ...credentials, password: e.target.value })}
                            />
                        </div>
                    </div>

                    <button
                        disabled={loading}
                        className="btn btn-primary"
                        style={{
                            width: '100%',
                            padding: '16px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '10px',
                            fontSize: '1rem',
                            fontWeight: 700,
                            borderRadius: '12px',
                            boxShadow: '0 4px 15px rgba(0, 82, 155, 0.4)'
                        }}
                    >
                        {loading ? 'Sedang Memproses...' : (
                            <>Masuk Sekarang <ArrowRight size={20} /></>
                        )}
                    </button>
                </form>

                {/* Footer */}
                <div style={{ textAlign: 'center', marginTop: '30px', paddingTop: '20px', borderTop: '1px solid #eee' }}>
                    <p style={{ color: 'var(--gray)', fontSize: '0.95rem' }}>
                        Belum punya akun?{' '}
                        <Link to="/register" style={{ color: 'var(--primary)', fontWeight: '700' }}>
                            Daftar di sini
                        </Link>
                    </p>
                </div>
            </motion.div>
        </div>
    );
};

export default Login;
