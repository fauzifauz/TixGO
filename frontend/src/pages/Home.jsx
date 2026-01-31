import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
    Search, MapPin, Calendar, Train,
    Ticket, CreditCard, UserCheck, ShieldCheck,
    Zap, Gem, ChevronRight, HelpCircle,
    Newspaper, Tag, Star, X, CheckCircle, AlertCircle
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import TicketSearchForm from '../components/TicketSearchForm';
import './Home.css';

const Home = () => {
    const [alert, setAlert] = useState(null);

    const { user } = useAuth();
    const navigate = useNavigate();

    // Handle pending promo after login
    useEffect(() => {
        // Handle pending promo logic removed as requested
    }, [user]);



    // Promo claiming logic removed as requested

    // Promo data removed

    const guideSteps = [
        { icon: <Search />, title: 'Cari Jadwal', desc: 'Pilih rute, tanggal, dan jumlah penumpang.' },
        { icon: <Ticket />, title: 'Pilih Kereta', desc: 'Tentukan kereta dan kelas yang sesuai budget.' },
        { icon: <UserCheck />, title: 'Isi Data', desc: 'Lengkapi data penumpang serta nomor kursi.' },
        { icon: <CreditCard />, title: 'Bayar Mudah', desc: 'Lakukan pembayaran aman dengan beragam metode.' }
    ];

    const faqs = [
        { q: 'Bagaimana cara membatalkan pemesanan?', a: 'Anda dapat melakukan pembatalan melalui menu Dashboard > Riwayat Pemesanan sebelum jadwal keberangkatan.' },
        { q: 'Apakah saya bisa mengubah jadwal (reschedule)?', a: 'Untuk saat ini perubahan jadwal hanya bisa dilakukan di loket stasiun terdekat.' },
        { q: 'Metode pembayaran apa saja yang tersedia?', a: 'Kami mendukung transfer bank, e-wallet, dan kartu kredit melalui sistem Stripe yang aman.' }
    ];

    return (
        <div className="home-page">
            <AnimatePresence>
                {alert && (
                    <motion.div
                        initial={{ opacity: 0, y: -50 }}
                        animate={{ opacity: 1, y: 20 }}
                        exit={{ opacity: 0, y: -50 }}
                        style={{
                            position: 'fixed',
                            top: 0,
                            left: '50%',
                            transform: 'translateX(-50%)',
                            zIndex: 1000,
                            width: '90%',
                            maxWidth: '500px',
                            padding: '15px 20px',
                            borderRadius: '12px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            boxShadow: '0 10px 30px rgba(0,0,0,0.15)',
                            background: alert.type === 'success' ? '#e8f5e9' : (alert.type === 'error' ? '#ffebee' : '#e3f2fd'),
                            color: alert.type === 'success' ? '#2e7d32' : (alert.type === 'error' ? '#c62828' : '#1565c0'),
                            border: `1px solid ${alert.type === 'success' ? '#a5d6a7' : (alert.type === 'error' ? '#ef9a9a' : '#90caf9')}`
                        }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            {alert.type === 'success' ? <CheckCircle size={24} /> : (alert.type === 'error' ? <AlertCircle size={24} /> : <Tag size={24} />)}
                            <span style={{ fontWeight: 600 }}>{alert.message}</span>
                        </div>
                        <button onClick={() => setAlert(null)} style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', padding: '5px' }}>
                            <X size={20} />
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Hero Section */}
            <section className="hero" style={{
                backgroundImage: 'linear-gradient(rgba(0, 47, 95, 0.75), rgba(0, 47, 95, 0.75)), url(/img/BGLANDINGPAGE.jpg)',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat',
                color: 'var(--light)',
                padding: '100px 0',
                textAlign: 'center',
                position: 'relative',
                overflow: 'hidden'
            }}>
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    className="container"
                >
                    <h1 style={{ color: 'var(--light)', fontSize: '3.5rem', marginBottom: '20px', fontWeight: 800 }}>
                        Perjalanan Aman, <br /> Sampai Tujuan Nyaman
                    </h1>
                    <p style={{ fontSize: '1.2rem', marginBottom: '40px', opacity: 0.9 }}>
                        Platform pemesanan tiket kereta api tercepat, termudah, dan terpercaya di seluruh Indonesia.
                    </p>

                    <TicketSearchForm />
                </motion.div>
            </section>

            {/* Promo Section Removed as per user request */}

            {/* Guide Section */}
            <section style={{ padding: '80px 0' }}>
                <div className="container">
                    <div style={{ textAlign: 'center', marginBottom: '60px' }}>
                        <h2>Cara Pesan Tiket di TixGo</h2>
                        <p style={{ color: 'var(--gray)' }}>Hanya butuh 4 langkah mudah untuk mendapatkan tiket perjalanan Anda.</p>
                    </div>
                    <div className="guide-steps">
                        {guideSteps.map((step, i) => (
                            <div key={i} style={{ textAlign: 'center', position: 'relative' }}>
                                <div style={{
                                    width: '80px', height: '80px', borderRadius: '50%', background: '#eef6ff',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px',
                                    color: 'var(--primary)', border: '2px solid white', boxShadow: '0 10px 20px rgba(0,0,0,0.05)'
                                }}>
                                    {React.cloneElement(step.icon, { size: 32 })}
                                </div>
                                <h4 style={{ marginBottom: '10px' }}>{step.title}</h4>
                                <p style={{ color: 'var(--gray)', fontSize: '0.9rem' }}>{step.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Features (Refined) */}
            <section style={{ padding: '80px 0', background: 'var(--primary)', color: 'white' }}>
                <div className="container">
                    <div style={{ textAlign: 'center', marginBottom: '60px' }}>
                        <h2 style={{ color: 'white' }}>Keunggulan Menggunakan TixGo</h2>
                        <p style={{ opacity: 0.8 }}>Memberikan standar kenyamanan baru dalam bertransportasi.</p>
                    </div>
                    <div className="features-grid">
                        <div className="card" style={{ background: 'rgba(255,255,255,0.1)', border: 'none', color: 'white', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '30px' }}>
                            <Zap size={40} color="var(--secondary)" style={{ marginBottom: '20px' }} />
                            <h3 style={{ color: 'white', marginBottom: '10px' }}>Konfirmasi Instan</h3>
                            <p style={{ opacity: 0.8, fontSize: '0.95rem' }}>E-Tiket akan terbit segera setelah pembayaran Anda terverifikasi secara otomatis.</p>
                        </div>
                        <div className="card" style={{ background: 'rgba(255,255,255,0.1)', border: 'none', color: 'white', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '30px' }}>
                            <ShieldCheck size={40} color="var(--secondary)" style={{ marginBottom: '20px' }} />
                            <h3 style={{ color: 'white', marginBottom: '10px' }}>Aman & Terpercaya</h3>
                            <p style={{ opacity: 0.8, fontSize: '0.95rem' }}>Mitra resmi PT KAI dengan sistem keamanan transaksi terenkripsi 256-bit.</p>
                        </div>
                        <div className="card" style={{ background: 'rgba(255,255,255,0.1)', border: 'none', color: 'white', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '30px' }}>
                            <Star size={40} color="var(--secondary)" style={{ marginBottom: '20px' }} />
                            <h3 style={{ color: 'white', marginBottom: '10px' }}>Layanan Premium</h3>
                            <p style={{ opacity: 0.8, fontSize: '0.95rem' }}>Kami menyediakan dukungan pelanggan 24 jam untuk membantu kendala perjalanan Anda.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Testimonials & FAQ Section */}
            <section style={{ padding: '80px 0' }}>
                <div className="container">
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '60px' }}>
                        {/* Testimonials */}
                        <div>
                            <h2 style={{ marginBottom: '40px', display: 'flex', alignItems: 'center', gap: '10px' }}><Star fill="var(--secondary)" color="var(--secondary)" /> Apa Kata Mereka?</h2>
                            <div className="card" style={{ background: '#f8f9fa', border: 'none', padding: '30px' }}>
                                <p style={{ fontSize: '1.1rem', fontStyle: 'italic', marginBottom: '20px', lineHeight: '1.8' }}>
                                    "Pengalaman pesan tiket di TixGo sangat memuaskan. Antarmukanya bersih, pembayarannya cepat, dan tiket langsung masuk email dalam sekejap!"
                                </p>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                    <img src="/img/ANDI.jpg" alt="Andi Pratama" style={{ width: '50px', height: '50px', borderRadius: '50%', objectFit: 'cover' }} />
                                    <div>
                                        <h4 style={{ margin: 0 }}>Andi Pratama</h4>
                                        <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--gray)' }}>Pelanggan Setia</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* FAQ */}
                        <div>
                            <h2 style={{ marginBottom: '40px', display: 'flex', alignItems: 'center', gap: '10px' }}><HelpCircle color="var(--primary)" /> FAQ Seputar TixGo</h2>
                            <div style={{ display: 'grid', gap: '15px' }}>
                                {faqs.map((faq, i) => (
                                    <details key={i} className="card" style={{ padding: 0 }}>
                                        <summary style={{ padding: '20px', fontWeight: 600, cursor: 'pointer', outline: 'none' }}>{faq.q}</summary>
                                        <div style={{ padding: '0 20px 20px', color: 'var(--gray)', fontSize: '0.95rem', lineHeight: '1.6' }}>{faq.a}</div>
                                    </details>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Home;
