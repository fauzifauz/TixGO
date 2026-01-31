import React from 'react';
import { motion } from 'framer-motion';
import { Users, Target, Shield, Award } from 'lucide-react';

const About = () => {
    return (
        <div className="about-page">
            <section className="hero" style={{
                backgroundImage: 'linear-gradient(rgba(0, 31, 63, 0.75), rgba(0, 47, 95, 0.75)), url(/img/BGTENTANGKAMI.jpg)',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat',
                color: 'var(--light)',
                padding: '100px 0',
                textAlign: 'center'
            }}>
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="container"
                >
                    <h1 style={{ fontSize: '3.5rem', marginBottom: '20px', color: 'var(--light)' }}>Tentang TixGo</h1>
                    <p style={{ fontSize: '1.2rem', maxWidth: '800px', margin: '0 auto', opacity: 0.9 }}>
                        Revolusi pemesanan tiket kereta api di Indonesia. Kami hadir untuk memberikan pengalaman perjalanan yang lebih cerdas, efisien, dan menyenangkan.
                    </p>
                </motion.div>
            </section>

            <section className="container" style={{ padding: '80px 0' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '50px', alignItems: 'center' }}>
                    <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
                        <h2 style={{ marginBottom: '20px' }}>Visi & Misi Kami</h2>
                        <p style={{ marginBottom: '20px', lineHeight: '1.8', color: 'var(--gray)' }}>
                            TixGo didirikan dengan satu tujuan utama: memudahkan mobilitas masyarakat Indonesia melalui teknologi. Kami percaya bahwa setiap perjalanan harus dimulai dengan kemudahan.
                        </p>
                        <ul style={{ listStyle: 'none', padding: 0 }}>
                            <li style={{ display: 'flex', gap: '15px', marginBottom: '15px' }}>
                                <div style={{ color: 'var(--primary)' }}><Target size={24} /></div>
                                <div>
                                    <h4 style={{ margin: 0 }}>Visi</h4>
                                    <p style={{ margin: 0, color: 'var(--gray)' }}>Menjadi platform transportasi kereta api terdepan dan paling terpercaya di Asia Tenggara.</p>
                                </div>
                            </li>
                            <li style={{ display: 'flex', gap: '15px' }}>
                                <div style={{ color: 'var(--secondary)' }}><Users size={24} /></div>
                                <div>
                                    <h4 style={{ margin: 0 }}>Misi</h4>
                                    <p style={{ margin: 0, color: 'var(--gray)' }}>Memberikan akses tiket yang transparan, sistem pembayaran yang aman, dan layanan pelanggan yang luar biasa.</p>
                                </div>
                            </li>
                        </ul>
                    </motion.div>
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        style={{ height: '400px', borderRadius: '24px', overflow: 'hidden' }}
                    >
                        <img
                            src="/img/VISIMISI.png"
                            alt="Visi Kami"
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                    </motion.div>
                </div>
            </section>

            <section style={{ background: '#f8f9fa', padding: '80px 0' }}>
                <div className="container">
                    <h2 style={{ textAlign: 'center', marginBottom: '50px' }}>Nilai-Nilai Kami</h2>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '30px' }}>
                        {[
                            { icon: <Shield />, title: 'Keamanan', desc: 'Sistem pembayaran terenkripsi tingkat tinggi.' },
                            { icon: <Target />, title: 'Akurasi', desc: 'Data jadwal yang real-time dan presisi.' },
                            { icon: <Award />, title: 'Kualitas', desc: 'Standar layanan kelas dunia untuk semua.' }
                        ].map((val, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.1 }}
                                viewport={{ once: true }}
                                className="card"
                                style={{ textAlign: 'center' }}
                            >
                                <div style={{ color: 'var(--primary)', marginBottom: '15px', display: 'flex', justifyContent: 'center' }}>
                                    {React.cloneElement(val.icon, { size: 40 })}
                                </div>
                                <h3>{val.title}</h3>
                                <p style={{ color: 'var(--gray)' }}>{val.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>
        </div>
    );
};

export default About;
