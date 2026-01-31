import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import AuthService from '../services/AuthService';
import { UserPlus, User, Mail, Lock, ArrowRight, Train } from 'lucide-react';
import { motion } from 'framer-motion';

const Register = () => {
    const [formData, setFormData] = useState({ username: '', email: '', password: '', confirmPassword: '' });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (formData.password !== formData.confirmPassword) {
            return setError('Konfirmasi password tidak sesuai.');
        }

        setLoading(true);
        setError('');
        try {
            await AuthService.register({
                username: formData.username,
                email: formData.email,
                password: formData.password,
                role: 'CUSTOMER'
            });
            setSuccess('Registrasi berhasil! Mengalihkan ke halaman login...');
            setTimeout(() => navigate('/login'), 2000);
        } catch (err) {
            setError(err.response?.data?.message || 'Registrasi gagal. Silakan coba lagi.');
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
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="login-card glass"
                style={{
                    width: '100%',
                    maxWidth: '500px',
                    padding: '40px',
                    borderRadius: '24px',
                    background: 'rgba(255, 255, 255, 0.95)',
                    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
                }}
            >
                {/* Header */}
                <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                    <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', textDecoration: 'none', marginBottom: '20px' }}>
                        <div style={{ background: 'var(--primary)', padding: '8px', borderRadius: '12px' }}>
                            <Train color="white" size={24} />
                        </div>
                        <span style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary)' }}>TixGo</span>
                    </Link>
                    <h2 style={{ fontSize: '1.6rem', marginBottom: '8px' }}>Buat Akun Baru</h2>
                    <p style={{ color: 'var(--gray)', fontSize: '0.9rem' }}>Bergabunglah untuk pengalaman perjalanan terbaik</p>
                </div>

                {/* Alerts */}
                {error && <div style={{ background: '#ffebee', color: '#c62828', padding: '12px', borderRadius: '12px', marginBottom: '20px', textAlign: 'center', fontSize: '0.9rem' }}>⚠️ {error}</div>}
                {success && <div style={{ background: '#e8f5e9', color: '#2e7d32', padding: '12px', borderRadius: '12px', marginBottom: '20px', textAlign: 'center', fontSize: '0.9rem' }}>✅ {success}</div>}

                {/* Form */}
                <form onSubmit={handleSubmit}>
                    <div style={{ display: 'grid', gap: '15px' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '0.85rem' }}>Username</label>
                            <div style={{ position: 'relative' }}>
                                <User size={18} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--primary)' }} />
                                <input
                                    type="text"
                                    required
                                    style={{
                                        width: '100%', padding: '12px 12px 12px 45px', borderRadius: '12px', border: '2px solid #e0e0e0', background: '#f8f9fa', outline: 'none'
                                    }}
                                    placeholder="Username unik"
                                    value={formData.username}
                                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                />
                            </div>
                        </div>

                        <div>
                            <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '0.85rem' }}>Email</label>
                            <div style={{ position: 'relative' }}>
                                <Mail size={18} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--primary)' }} />
                                <input
                                    type="email"
                                    required
                                    style={{
                                        width: '100%', padding: '12px 12px 12px 45px', borderRadius: '12px', border: '2px solid #e0e0e0', background: '#f8f9fa', outline: 'none'
                                    }}
                                    placeholder="email@contoh.com"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                />
                            </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '0.85rem' }}>Password</label>
                                <div style={{ position: 'relative' }}>
                                    <Lock size={18} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--primary)' }} />
                                    <input
                                        type="password"
                                        required
                                        style={{
                                            width: '100%', padding: '12px 12px 12px 45px', borderRadius: '12px', border: '2px solid #e0e0e0', background: '#f8f9fa', outline: 'none'
                                        }}
                                        placeholder="Min. 6 karakter"
                                        value={formData.password}
                                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    />
                                </div>
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '0.85rem' }}>Ulangi Password</label>
                                <div style={{ position: 'relative' }}>
                                    <Lock size={18} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--primary)' }} />
                                    <input
                                        type="password"
                                        required
                                        style={{
                                            width: '100%', padding: '12px 12px 12px 45px', borderRadius: '12px', border: '2px solid #e0e0e0', background: '#f8f9fa', outline: 'none'
                                        }}
                                        placeholder="Konfirmasi"
                                        value={formData.confirmPassword}
                                        onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    <button disabled={loading} className="btn btn-primary" style={{ width: '100%', marginTop: '25px', padding: '14px', borderRadius: '12px', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
                        {loading ? 'Memproses...' : (
                            <>Daftar Sekarang <ArrowRight size={18} /></>
                        )}
                    </button>
                </form>

                <div style={{ textAlign: 'center', marginTop: '25px', paddingTop: '20px', borderTop: '1px solid #eee' }}>
                    <p style={{ color: 'var(--gray)', fontSize: '0.9rem' }}>
                        Sudah punya akun? <Link to="/login" style={{ color: 'var(--primary)', fontWeight: '700' }}>Login di sini</Link>
                    </p>
                </div>
            </motion.div>
        </div>
    );
};

export default Register;
