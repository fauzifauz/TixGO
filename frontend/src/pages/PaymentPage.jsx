import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import {
    CreditCard, CheckCircle, ShieldCheck, AlertCircle,
    ChevronRight, Train, MapPin, Calendar, Clock, User
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';

// Initialize Stripe with the provided public key
// Note: Normally we'd use a public key here. I'll use the one from the request if possible, 
// otherwise a generic test one. The user provided sk_..., so I'll assume pk_test_51StEdkCQHbYHU5hTfDB54f8TGh0lJzIVAZhNg2mJRAlju8kswlpUZRM4v4ljiAClWy5eFRGOL4RM0EYE9Zh9ICPn00gfP8ZnMU is the corresponding PK (found in CustomerDashboard.jsx)
const stripePromise = loadStripe('pk_test_51StEdkCQHbYHU5hTfDB54f8TGh0lJzIVAZhNg2mJRAlju8kswlpUZRM4v4ljiAClWy5eFRGOL4RM0EYE9Zh9ICPn00gfP8ZnMU');

const CheckoutForm = ({ booking, onSuccess }) => {
    const stripe = useStripe();
    const elements = useElements();
    const [error, setError] = useState(null);
    const [processing, setProcessing] = useState(false);

    const handleSubmit = async (event) => {
        event.preventDefault();
        setProcessing(true);
        setError(null);

        if (!stripe || !elements) return;

        // Stripe minimum check (~$0.50)
        if (booking.totalPrice < 8000) {
            setError(`Maaf, total pembayaran (Rp ${booking.totalPrice.toLocaleString()}) terlalu kecil untuk Stripe. Minimal Rp 8.000.`);
            setProcessing(false);
            return;
        }

        try {
            // 1. Create Payment Intent on backend
            const { data } = await api.post(`/bookings/${booking.bookingCode}/initiate-payment`);
            const { clientSecret, id } = data;

            // 2. Confirm payment on frontend
            const result = await stripe.confirmCardPayment(clientSecret, {
                payment_method: {
                    card: elements.getElement(CardElement),
                    billing_details: {
                        name: booking.customer.fullName || booking.customer.username,
                        email: booking.customer.email,
                    },
                },
            });

            if (result.error) {
                setError(result.error.message);
                setProcessing(false);
            } else {
                if (result.paymentIntent.status === 'succeeded') {
                    // 3. Confirm payment on backend
                    await api.post(`/${booking.bookingCode}/confirm-payment`, null, {
                        params: { stripeIntentId: id }
                    });
                    onSuccess();
                }
            }
        } catch (err) {
            setError(err.response?.data || 'Terjadi kesalahan sistem. Silakan coba lagi.');
            setProcessing(false);
        }
    };

    return (
        <form onSubmit={handleSubmit}>
            <div style={{
                padding: '20px',
                border: '2px solid #e2e8f0',
                borderRadius: '12px',
                background: 'white',
                marginBottom: '20px'
            }}>
                <CardElement options={{
                    style: {
                        base: {
                            fontSize: '16px',
                            color: '#424770',
                            '::placeholder': { color: '#aab7c4' },
                        },
                        invalid: { color: '#9e2146' },
                    },
                }} />
            </div>

            {error && (
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{
                        color: '#dc2626',
                        background: '#fee2e2',
                        padding: '12px',
                        borderRadius: '8px',
                        marginBottom: '20px',
                        fontSize: '0.9rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px'
                    }}
                >
                    <AlertCircle size={18} /> {error}
                </motion.div>
            )}

            <button
                type="submit"
                disabled={!stripe || processing}
                className="btn-primary"
                style={{
                    width: '100%',
                    height: '56px',
                    fontSize: '1.1rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '10px',
                    borderRadius: '12px',
                    boxShadow: '0 10px 15px -3px rgba(0, 82, 155, 0.2)'
                }}
            >
                {processing ? 'Memproses...' : (
                    <>Bayar Sekarang <CreditCard size={22} /></>
                )}
            </button>
        </form>
    );
};

const PaymentPage = () => {
    const [searchParams] = useSearchParams();
    const bookingCode = searchParams.get('bookingCode');
    const navigate = useNavigate();
    const [booking, setBooking] = useState(null);
    const [loading, setLoading] = useState(true);
    const [paymentStatus, setPaymentStatus] = useState('pending'); // pending, success

    useEffect(() => {
        api.get(`/${bookingCode}`)
            .then(res => {
                setBooking(res.data);
                setLoading(false);
            })
            .catch(err => {
                console.error('Error fetching booking:', err);
                setLoading(false);
            });
    }, [bookingCode]);

    if (loading) return (
        <div className="container" style={{ padding: '100px 0', textAlign: 'center' }}>
            <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }}>
                <Clock size={48} color="var(--primary)" />
            </motion.div>
            <p style={{ marginTop: '20px', color: 'var(--gray)' }}>Memuat data pembayaran...</p>
        </div>
    );

    if (!booking) return (
        <div className="container" style={{ padding: '100px 0', textAlign: 'center' }}>
            <AlertCircle size={64} color="#dc2626" />
            <h2 style={{ marginTop: '20px' }}>Pemesanan Tidak Ditemukan</h2>
            <button onClick={() => navigate('/dashboard')} className="btn btn-primary" style={{ marginTop: '20px' }}>Ke Dashboard</button>
        </div>
    );

    if (paymentStatus === 'success') {
        return (
            <div className="container" style={{ padding: '100px 0', textAlign: 'center' }}>
                <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', damping: 12 }}>
                    <div style={{
                        background: '#dcfce7',
                        width: '120px',
                        height: '120px',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto 30px',
                        boxShadow: '0 20px 25px -5px rgba(22, 163, 74, 0.1)'
                    }}>
                        <CheckCircle size={70} color="#16a34a" />
                    </div>
                    <h1 style={{ fontSize: '2.5rem', color: '#16a34a' }}>Pembayaran Berhasil!</h1>
                    <p style={{ color: '#475569', fontSize: '1.25rem', margin: '20px auto 40px', maxWidth: '600px', lineHeight: '1.8' }}>
                        Tiket Anda dengan kode <strong style={{ color: 'var(--primary)' }}>{booking.bookingCode}</strong> telah berhasil dilunasi.
                        Silakan cek dashboard untuk melihat e-tiket Anda.
                    </p>
                    <div style={{ display: 'flex', gap: '20px', justifyContent: 'center' }}>
                        <button onClick={() => navigate('/dashboard')} className="btn-primary" style={{ padding: '15px 30px' }}>Lihat Tiket Saya</button>
                        <button onClick={() => navigate('/')} className="btn-secondary" style={{ padding: '15px 30px' }}>Kembali ke Beranda</button>
                    </div>
                </motion.div>
            </div>
        );
    }

    return (
        <div className="container" style={{ padding: '60px 0' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '40px', alignItems: 'start' }}>
                {/* Left Side: Summary and Payment */}
                <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
                    <div style={{ marginBottom: '30px' }}>
                        <h1 style={{ fontSize: '2.2rem', marginBottom: '10px' }}>Selesaikan Pembayaran</h1>
                        <p style={{ color: 'var(--gray)', fontSize: '1.1rem' }}>
                            Segera lakukan pembayaran untuk mengamankan kursi Anda.
                        </p>
                    </div>

                    <div className="card" style={{ padding: '35px', marginBottom: '30px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', borderBottom: '1px solid #f1f5f9', paddingBottom: '20px' }}>
                            <h3 style={{ margin: 0 }}>Metode Pembayaran</h3>
                            <div style={{ display: 'flex', gap: '8px' }}>
                                <img src="https://upload.wikimedia.org/wikipedia/commons/5/5e/Visa_Inc._logo.svg" alt="Visa" style={{ height: '20px' }} />
                                <img src="https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg" alt="Mastercard" style={{ height: '20px' }} />
                            </div>
                        </div>

                        <Elements stripe={stripePromise}>
                            <CheckoutForm booking={booking} onSuccess={() => setPaymentStatus('success')} />
                        </Elements>

                        <div style={{ marginTop: '25px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', color: '#64748b', fontSize: '0.85rem' }}>
                            <ShieldCheck size={18} color="#16a34a" /> Semua transaksi diproses dengan enkripsi SSL 256-bit yang aman melalui Stripe.
                        </div>
                    </div>

                    {/* Security Seals */}
                    <div style={{ display: 'flex', justifyContent: 'center', gap: '40px', opacity: 0.6 }}>
                        <img src="https://upload.wikimedia.org/wikipedia/commons/b/ba/Stripe_Logo%2C_revised_2016.svg" alt="Stripe" style={{ height: '30px' }} />
                    </div>
                </motion.div>

                {/* Right Side: Trip Details */}
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                    <div className="card" style={{ padding: '0', overflow: 'hidden', border: '1px solid #e2e8f0' }}>
                        <div style={{ background: 'var(--primary)', color: 'white', padding: '25px' }}>
                            <p style={{ fontSize: '0.8rem', opacity: 0.8, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '5px' }}>Kode Booking</p>
                            <h2 style={{ color: 'white', margin: 0, fontSize: '1.8rem' }}>{booking.bookingCode}</h2>
                        </div>

                        <div style={{ padding: '30px' }}>
                            <div style={{ display: 'flex', gap: '15px', alignItems: 'center', marginBottom: '25px' }}>
                                <div style={{ background: '#eef6ff', p: '12px', borderRadius: '12px', color: 'var(--primary)' }}>
                                    <Train size={32} />
                                </div>
                                <div>
                                    <h3 style={{ margin: 0, fontSize: '1.25rem' }}>{booking.schedule.train.name}</h3>
                                    <p style={{ margin: 0, color: 'var(--gray)', fontSize: '0.9rem' }}>{booking.schedule.train.serviceClass}</p>
                                </div>
                            </div>

                            <div style={{ position: 'relative', paddingLeft: '20px', marginBottom: '30px' }}>
                                <div style={{ position: 'absolute', left: '0', top: '5px', bottom: '5px', width: '2px', background: 'dashed #cbd5e1', borderLeft: '2px dashed #cbd5e1' }}></div>
                                <div style={{ marginBottom: '25px', position: 'relative' }}>
                                    <div style={{ position: 'absolute', left: '-26px', top: '0', width: '12px', height: '12px', borderRadius: '50%', background: 'var(--primary)', border: '2px solid white', boxShadow: '0 0 0 2px var(--primary)' }}></div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <div>
                                            <p style={{ margin: 0, fontWeight: '800', fontSize: '1.1rem' }}>{booking.schedule.originStation.name}</p>
                                            <p style={{ margin: 0, color: 'var(--gray)', fontSize: '0.85rem' }}>{new Date(booking.schedule.departureTime).toLocaleDateString('id-ID', { dateStyle: 'full' })}</p>
                                        </div>
                                        <div style={{ textAlign: 'right' }}>
                                            <p style={{ margin: 0, fontWeight: '800', color: 'var(--primary)' }}>{new Date(booking.schedule.departureTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                                        </div>
                                    </div>
                                </div>
                                <div style={{ position: 'relative' }}>
                                    <div style={{ position: 'absolute', left: '-26px', bottom: '0', width: '12px', height: '12px', borderRadius: '50%', background: 'var(--secondary)', border: '2px solid white', boxShadow: '0 0 0 2px var(--secondary)' }}></div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <div>
                                            <p style={{ margin: 0, fontWeight: '800', fontSize: '1.1rem' }}>{booking.schedule.destinationStation.name}</p>
                                            <p style={{ margin: 0, color: 'var(--gray)', fontSize: '0.85rem' }}>{new Date(booking.schedule.arrivalTime).toLocaleDateString('id-ID', { dateStyle: 'full' })}</p>
                                        </div>
                                        <div style={{ textAlign: 'right' }}>
                                            <p style={{ margin: 0, fontWeight: '800', color: 'var(--primary)' }}>{new Date(booking.schedule.arrivalTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div style={{ borderTop: '2px dashed #f1f5f9', paddingTop: '20px', marginTop: '20px' }}>
                                <h4 style={{ fontSize: '0.9rem', color: '#1e293b', marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <User size={18} /> Rincian Penumpang
                                </h4>
                                {booking.passengers.map((p, idx) => (
                                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '0.9rem' }}>
                                        <span style={{ color: '#475569' }}>{p.name} <span style={{ color: '#94a3b8', fontSize: '0.8rem' }}>({p.seatNumber})</span></span>
                                        <span style={{ fontWeight: '600' }}>Dewasa</span>
                                    </div>
                                ))}
                            </div>

                            <div style={{ borderTop: '2px solid #f1f5f9', paddingTop: '20px', marginTop: '20px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', color: '#64748b' }}>
                                    <span>Harga Dasar</span>
                                    <span>Rp {(booking.totalPrice + (booking.discountApplied || 0)).toLocaleString()}</span>
                                </div>
                                {booking.discountApplied > 0 && (
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', color: '#16a34a', fontWeight: '600' }}>
                                        <span>Potongan Promo</span>
                                        <span>- Rp {booking.discountApplied.toLocaleString()}</span>
                                    </div>
                                )}
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '10px', fontSize: '1.4rem' }}>
                                    <span style={{ fontWeight: '600' }}>Total Bayar</span>
                                    <span style={{ fontWeight: '900', color: 'var(--secondary)' }}>Rp {booking.totalPrice.toLocaleString()}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default PaymentPage;
