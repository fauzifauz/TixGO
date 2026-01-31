import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Train, CreditCard, ShieldCheck, Headphones, Smartphone, Globe } from 'lucide-react';

const Services = () => {
    const services = [
        {
            icon: <Train size={40} color="var(--primary)" />,
            title: 'Tiket Kereta Api',
            desc: 'Pemesanan tiket kereta api untuk seluruh rute di Indonesia dengan pilihan kelas yang lengkap.'
        },
        {
            icon: <CreditCard size={40} color="var(--secondary)" />,
            title: 'Pembayaran Fleksibel',
            desc: 'Berbagai metode pembayaran mulai dari Virtual Account, E-Wallet, hingga Kartu Kredit melalui Stripe.'
        },
        {
            icon: <ShieldCheck size={40} color="var(--primary)" />,
            title: 'Keamanan Transaksi',
            desc: 'Proteksi data pelanggan dengan standar enkripsi industri global untuk keamanan maksimal.'
        },
        {
            icon: <Headphones size={40} color="var(--secondary)" />,
            title: 'Layanan 24/7',
            desc: 'Tim dukungan pelanggan yang siap membantu Anda kapan saja melalui live chat dan email.'
        },
        {
            icon: <Smartphone size={40} color="var(--primary)" />,
            title: 'Mobile Friendly',
            desc: 'Akses TixGo dari mana saja dengan tampilan yang responsif dan ringan di perangkat mobile.'
        },
        {
            icon: <Globe size={40} color="var(--secondary)" />,
            title: 'Real-time Tracking',
            desc: 'Pantau status keberangkatan dan posisi kereta Anda secara langsung dari aplikasi.'
        }
    ];

    return (
        <div className="services-page">
            <section style={{
                backgroundImage: 'linear-gradient(rgba(0, 47, 95, 0.75), rgba(0, 47, 95, 0.75)), url(/img/BGLAYANANN.jpg)',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat',
                color: 'white',
                padding: '100px 0',
                textAlign: 'center',
                borderBottom: '1px solid #eee'
            }}>
                <div className="container">
                    <motion.h1
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        style={{ fontSize: '3rem', marginBottom: '15px', color: 'white' }}
                    >
                        Layanan Kami
                    </motion.h1>
                    <p style={{ color: 'white', fontSize: '1.2rem', maxWidth: '600px', margin: '0 auto', opacity: 0.9 }}>
                        TixGo menyediakan berbagai solusi transportasi untuk memastikan kenyamanan perjalanan Anda.
                    </p>
                </div>
            </section>

            <section className="container" style={{ padding: '80px 0' }}>
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                    gap: '40px'
                }}>
                    {services.map((s, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.1 }}
                            viewport={{ once: true }}
                            className="card"
                            whileHover={{ y: -10, boxShadow: '0 20px 40px rgba(0,0,0,0.1)' }}
                            style={{ padding: '40px', textAlign: 'center' }}
                        >
                            <div style={{ marginBottom: '25px', background: '#f8f9fa', width: '80px', height: '80px', borderRadius: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 25px' }}>
                                {s.icon}
                            </div>
                            <h3 style={{ marginBottom: '15px' }}>{s.title}</h3>
                            <p style={{ color: 'var(--gray)', lineHeight: '1.6' }}>{s.desc}</p>
                        </motion.div>
                    ))}
                </div>
            </section>

            <section style={{ background: 'var(--primary)', color: 'white', padding: '80px 0', textAlign: 'center' }}>
                <div className="container">
                    <h2 style={{ color: 'white', marginBottom: '20px' }}>Siap Untuk Berangkat?</h2>
                    <p style={{ marginBottom: '40px', opacity: 0.9 }}>Dapatkan tiket perjalanan Anda sekarang hanya di TixGo.</p>
                    <Link to="/login" className="btn btn-secondary" style={{ padding: '15px 40px', fontSize: '1.1rem', display: 'inline-block' }}>Pesan Tiket Sekarang</Link>
                </div>
            </section>
        </div>
    );
};

export default Services;
