import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Phone, MapPin, Send, MessageCircle, Clock, Facebook, Instagram, Twitter, Linkedin, HeadphonesIcon } from 'lucide-react';

const Contact = () => {
    const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
    const [status, setStatus] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        setStatus('sending');
        setTimeout(() => {
            setStatus('success');
            setFormData({ name: '', email: '', subject: '', message: '' });
            setTimeout(() => setStatus(''), 3000);
        }, 1500);
    };

    const contactMethods = [
        {
            icon: <Mail />,
            title: 'Email',
            value: 'support@tixgo.com',
            description: 'Kirim email kapan saja',
            bgColor: '#eef6ff',
            iconColor: 'var(--primary)'
        },
        {
            icon: <Phone />,
            title: 'Telepon',
            value: '+62 812-3456-7890',
            description: 'Senin - Jumat, 08:00 - 17:00',
            bgColor: '#fff4ee',
            iconColor: 'var(--secondary)'
        },
        {
            icon: <MessageCircle />,
            title: 'WhatsApp',
            value: '+62 899-0000-1111',
            description: 'Chat langsung dengan kami',
            bgColor: '#e8f5e9',
            iconColor: '#25D366'
        },
        {
            icon: <MapPin />,
            title: 'Kantor Pusat',
            value: 'Jl. Gambir No. 1',
            description: 'Jakarta Pusat, DKI Jakarta 10110',
            bgColor: '#f3e5f5',
            iconColor: '#9c27b0'
        }
    ];

    const socialMedia = [
        { icon: <Facebook />, name: 'Facebook', link: '#', color: '#1877f2' },
        { icon: <Instagram />, name: 'Instagram', link: '#', color: '#e4405f' },
        { icon: <Twitter />, name: 'Twitter', link: '#', color: '#1da1f2' },
        { icon: <Linkedin />, name: 'LinkedIn', link: '#', color: '#0077b5' }
    ];

    return (
        <div className="contact-page">
            {/* Hero Section */}
            <section style={{
                backgroundImage: 'linear-gradient(rgba(0, 47, 95, 0.75), rgba(0, 47, 95, 0.75)), url(/img/BGKONTAKK.jpg)',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat',
                color: 'white',
                padding: '80px 0',
                textAlign: 'center'
            }}>
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="container"
                >
                    <h1 style={{ fontSize: '3rem', marginBottom: '20px', color: 'white' }}>Hubungi Kami</h1>
                    <p style={{ fontSize: '1.2rem', maxWidth: '700px', margin: '0 auto', opacity: 0.9 }}>
                        Tim customer service kami siap membantu Anda 24/7. Jangan ragu untuk menghubungi kami!
                    </p>
                </motion.div>
            </section>

            {/* Contact Methods Grid */}
            <section style={{ padding: '80px 0', background: '#f8f9fa' }}>
                <div className="container">
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '30px', marginBottom: '60px' }}>
                        {contactMethods.map((method, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.1 }}
                                viewport={{ once: true }}
                                whileHover={{ y: -10, boxShadow: '0 20px 40px rgba(0,0,0,0.1)' }}
                                className="card"
                                style={{ textAlign: 'center', padding: '30px', border: 'none' }}
                            >
                                <div style={{
                                    background: method.bgColor,
                                    width: '70px',
                                    height: '70px',
                                    borderRadius: '50%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    margin: '0 auto 20px'
                                }}>
                                    {React.cloneElement(method.icon, { size: 30, color: method.iconColor })}
                                </div>
                                <h4 style={{ marginBottom: '10px' }}>{method.title}</h4>
                                <p style={{ fontWeight: 600, color: 'var(--primary)', marginBottom: '5px' }}>{method.value}</p>
                                <p style={{ fontSize: '0.85rem', color: 'var(--gray)', margin: 0 }}>{method.description}</p>
                            </motion.div>
                        ))}
                    </div>

                    {/* Main Contact Section */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '50px', alignItems: 'start' }}>
                        {/* Left Side - Additional Info */}
                        <motion.div
                            initial={{ opacity: 0, x: -30 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                        >
                            {/* Operating Hours */}
                            <div className="card" style={{ marginBottom: '30px', padding: '30px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '20px' }}>
                                    <Clock size={28} color="var(--primary)" />
                                    <h3 style={{ margin: 0 }}>Jam Operasional</h3>
                                </div>
                                <div style={{ display: 'grid', gap: '12px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #eee' }}>
                                        <span style={{ fontWeight: 600 }}>Senin - Jumat</span>
                                        <span style={{ color: 'var(--primary)' }}>08:00 - 20:00</span>
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #eee' }}>
                                        <span style={{ fontWeight: 600 }}>Sabtu</span>
                                        <span style={{ color: 'var(--primary)' }}>09:00 - 17:00</span>
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0' }}>
                                        <span style={{ fontWeight: 600 }}>Minggu & Libur</span>
                                        <span style={{ color: 'var(--primary)' }}>10:00 - 15:00</span>
                                    </div>
                                </div>
                            </div>

                            {/* Customer Support */}
                            <div className="card" style={{ marginBottom: '30px', padding: '30px', background: 'linear-gradient(135deg, var(--primary), #003061)', color: 'white' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '15px' }}>
                                    <HeadphonesIcon size={28} />
                                    <h3 style={{ margin: 0, color: 'white' }}>Customer Support 24/7</h3>
                                </div>
                                <p style={{ opacity: 0.9, lineHeight: '1.6', marginBottom: '15px' }}>
                                    Tim support kami siap membantu Anda kapan saja untuk masalah darurat dan pertanyaan mendesak.
                                </p>
                                <button className="btn" style={{ background: 'white', color: 'var(--primary)', fontWeight: 600, width: '100%' }}>
                                    Chat Sekarang
                                </button>
                            </div>

                            {/* Social Media */}
                            <div className="card" style={{ padding: '30px' }}>
                                <h3 style={{ marginBottom: '20px' }}>Ikuti Kami</h3>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '15px' }}>
                                    {socialMedia.map((social, i) => (
                                        <motion.a
                                            key={i}
                                            href={social.link}
                                            whileHover={{ scale: 1.05 }}
                                            whileTap={{ scale: 0.95 }}
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '10px',
                                                padding: '12px',
                                                borderRadius: '12px',
                                                background: '#f8f9fa',
                                                textDecoration: 'none',
                                                color: 'var(--dark)',
                                                fontWeight: 500
                                            }}
                                        >
                                            {React.cloneElement(social.icon, { size: 20, color: social.color })}
                                            {social.name}
                                        </motion.a>
                                    ))}
                                </div>
                            </div>
                        </motion.div>

                        {/* Right Side - Contact Form */}
                        <motion.div
                            initial={{ opacity: 0, x: 30 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                        >
                            <div className="card" style={{ padding: '40px' }}>
                                <h3 style={{ marginBottom: '10px' }}>Kirim Pesan</h3>
                                <p style={{ color: 'var(--gray)', marginBottom: '30px' }}>
                                    Isi formulir di bawah ini dan kami akan merespons dalam 24 jam.
                                </p>
                                <form onSubmit={handleSubmit}>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
                                        <div>
                                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '0.9rem' }}>Nama Lengkap *</label>
                                            <input
                                                type="text"
                                                required
                                                placeholder="Masukkan nama Anda"
                                                className="btn"
                                                style={{ width: '100%', background: '#f8f9fa', border: '2px solid #e0e0e0' }}
                                                value={formData.name}
                                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            />
                                        </div>
                                        <div>
                                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '0.9rem' }}>Email *</label>
                                            <input
                                                type="email"
                                                required
                                                placeholder="email@example.com"
                                                className="btn"
                                                style={{ width: '100%', background: '#f8f9fa', border: '2px solid #e0e0e0' }}
                                                value={formData.email}
                                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                            />
                                        </div>
                                    </div>
                                    <div style={{ marginBottom: '20px' }}>
                                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '0.9rem' }}>Subjek *</label>
                                        <input
                                            type="text"
                                            required
                                            placeholder="Topik pesan Anda"
                                            className="btn"
                                            style={{ width: '100%', background: '#f8f9fa', border: '2px solid #e0e0e0' }}
                                            value={formData.subject}
                                            onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                                        />
                                    </div>
                                    <div style={{ marginBottom: '30px' }}>
                                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '0.9rem' }}>Pesan *</label>
                                        <textarea
                                            rows="6"
                                            required
                                            placeholder="Tulis pesan Anda di sini..."
                                            className="btn"
                                            style={{ width: '100%', background: '#f8f9fa', border: '2px solid #e0e0e0', resize: 'vertical' }}
                                            value={formData.message}
                                            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                                        ></textarea>
                                    </div>
                                    <motion.button
                                        type="submit"
                                        disabled={status === 'sending'}
                                        className="btn btn-primary"
                                        style={{
                                            width: '100%',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            gap: '10px',
                                            padding: '15px',
                                            fontSize: '1rem',
                                            fontWeight: 700
                                        }}
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                    >
                                        {status === 'sending' ? (
                                            'Mengirim...'
                                        ) : status === 'success' ? (
                                            '✓ Pesan Terkirim!'
                                        ) : (
                                            <>Kirim Pesan <Send size={18} /></>
                                        )}
                                    </motion.button>
                                    {status === 'success' && (
                                        <motion.p
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            style={{ marginTop: '15px', color: 'green', textAlign: 'center', fontWeight: 600 }}
                                        >
                                            Terima kasih! Pesan Anda telah terkirim.
                                        </motion.p>
                                    )}
                                </form>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* Map Section (Optional) */}
            <section style={{ padding: '60px 0', background: 'white' }}>
                <div className="container">
                    <h2 style={{ textAlign: 'center', marginBottom: '40px' }}>Lokasi Kantor Kami</h2>
                    <div style={{
                        width: '100%',
                        height: '450px',
                        borderRadius: '16px',
                        overflow: 'hidden',
                        boxShadow: '0 10px 30px rgba(0,0,0,0.1)'
                    }}>
                        <iframe
                            src="https://maps.google.com/maps?q=Jl.%20Gambir%20No.%201,%20Jakarta%20Pusat&t=&z=15&ie=UTF8&iwloc=&output=embed"
                            width="100%"
                            height="100%"
                            style={{ border: 0 }}
                            allowFullScreen=""
                            loading="lazy"
                            title="TixGo Office Location"
                        ></iframe>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Contact;
