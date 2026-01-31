import React, { useState } from 'react';
import AuthService from '../services/AuthService';
import { Mail, HelpCircle, ArrowLeft } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

const ForgotPassword = () => {
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');
        setError('');
        try {
            await AuthService.forgotPassword(email);
            setMessage('Token dikirim! Silakan periksa email Anda.');
            // Redirect ke halaman input token setelah 2 detik
            setTimeout(() => navigate('/reset-password'), 2000);
        } catch (err) {
            setError('Email tidak terdaftar atau terjadi kesalahan.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="card"
                style={{ width: '100%', maxWidth: '400px', padding: '40px' }}
            >
                <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                    <div style={{ background: '#f8f9fa', width: '60px', height: '60px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 15px' }}>
                        <HelpCircle color="var(--primary)" size={30} />
                    </div>
                    <h2>Lupa Password?</h2>
                    <p style={{ color: 'var(--gray)' }}>Masukkan email Anda untuk menerima token reset</p>
                </div>

                {message && <div style={{ background: '#e8f5e9', color: '#2e7d32', padding: '10px', borderRadius: '8px', marginBottom: '20px', textAlign: 'center', fontSize: '0.9rem' }}>{message}</div>}
                {error && <div style={{ background: '#ffebee', color: '#c62828', padding: '10px', borderRadius: '8px', marginBottom: '20px', textAlign: 'center', fontSize: '0.9rem' }}>{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: '25px' }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>Email</label>
                        <div style={{ position: 'relative' }}>
                            <Mail size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--gray)' }} />
                            <input
                                type="email"
                                required
                                className="btn"
                                style={{ width: '100%', paddingLeft: '40px', background: '#f8f9fa', border: '1px solid #ddd' }}
                                placeholder="nama@email.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>
                    </div>
                    <button disabled={loading} className="btn btn-primary" style={{ width: '100%' }}>
                        {loading ? 'Mengirim...' : 'Kirim Link Reset'}
                    </button>
                </form>

                <div style={{ textAlign: 'center', marginTop: '30px' }}>
                    <Link to="/login" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '0.9rem', color: 'var(--gray)' }}>
                        <ArrowLeft size={16} /> Kembali ke Login
                    </Link>
                </div>
            </motion.div>
        </div>
    );
};

export default ForgotPassword;
