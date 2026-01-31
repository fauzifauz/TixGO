import React, { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import AuthService from '../services/AuthService';
import { Lock, CheckCircle, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

const ResetPassword = () => {
    const [searchParams] = useSearchParams();
    const urlToken = searchParams.get('token');

    // Jika ada token di URL, gunakan itu. Jika tidak, kosong.
    const [token, setToken] = useState(urlToken || '');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (newPassword !== confirmPassword) {
            return setError('Konfirmasi password tidak sesuai.');
        }

        if (!token) {
            return setError('Token reset password wajib diisi.');
        }

        setLoading(true);
        setMessage('');
        setError('');
        try {
            await AuthService.resetPassword(token, newPassword);
            setMessage('Password berhasil diperbarui! Silakan login kembali.');
            setTimeout(() => navigate('/login'), 2000);
        } catch (err) {
            setError('Token sudah tidak berlaku atau terjadi kesalahan.');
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
                    <div style={{ background: '#eef6ff', width: '60px', height: '60px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 15px' }}>
                        <Lock color="var(--primary)" size={30} />
                    </div>
                    <h2>Reset Password</h2>
                    <p style={{ color: 'var(--gray)' }}>Buat password baru Anda</p>
                </div>

                {message && <div style={{ background: '#e8f5e9', color: '#2e7d32', padding: '10px', borderRadius: '8px', marginBottom: '20px', textAlign: 'center', fontSize: '0.9rem' }}>{message}</div>}
                {error && <div style={{ background: '#ffebee', color: '#c62828', padding: '10px', borderRadius: '8px', marginBottom: '20px', textAlign: 'center', fontSize: '0.9rem' }}>{error}</div>}

                <form onSubmit={handleSubmit}>
                    {/* Tampilkan input token HANYA jika tidak ada token di URL */}
                    {!urlToken && (
                        <div style={{ marginBottom: '15px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>Kode Token</label>
                            <input
                                type="text"
                                required
                                placeholder="Masukkan kode dari email"
                                className="btn"
                                style={{ width: '100%', background: '#f8f9fa', border: '1px solid #ddd' }}
                                value={token}
                                onChange={(e) => setToken(e.target.value)}
                            />
                        </div>
                    )}

                    <div style={{ marginBottom: '15px' }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>Password Baru</label>
                        <input
                            type="password"
                            required
                            className="btn"
                            style={{ width: '100%', background: '#f8f9fa', border: '1px solid #ddd' }}
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                        />
                    </div>
                    <div style={{ marginBottom: '25px' }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>Konfirmasi Password</label>
                        <input
                            type="password"
                            required
                            className="btn"
                            style={{ width: '100%', background: '#f8f9fa', border: '1px solid #ddd' }}
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                        />
                    </div>
                    <button disabled={loading} className="btn btn-primary" style={{ width: '100%' }}>
                        {loading ? 'Menyimpan...' : 'Perbarui Password'}
                    </button>
                </form>
            </motion.div>
        </div>
    );
};

export default ResetPassword;
