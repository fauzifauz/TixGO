import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Twitter, Instagram, Mail, Phone, MapPin } from 'lucide-react';

const Footer = () => {
    const socialLinks = [
        { icon: <Facebook size={20} />, href: "https://facebook.com", label: "Facebook" },
        { icon: <Twitter size={20} />, href: "https://twitter.com", label: "Twitter" },
        { icon: <Instagram size={20} />, href: "https://instagram.com", label: "Instagram" }
    ];

    const quickLinks = [
        { to: "/", label: "Beranda" },
        { to: "/about", label: "Tentang Kami" },
        { to: "/services", label: "Layanan" },
        { to: "/contact", label: "Kontak" }
    ];

    const contactInfo = [
        {
            icon: <MapPin size={20} />,
            text: "Jl. Gambir No. 1, Jakarta Pusat",
            href: "https://www.google.com/maps/search/?api=1&query=Jl.+Gambir+No.+1,+Jakarta+Pusat,+DKI+Jakarta"
        },
        {
            icon: <Phone size={20} />,
            text: "+62 812-3456-7890",
            href: "tel:+6281234567890"
        },
        {
            icon: <Mail size={20} />,
            text: "support@tixgo.com",
            href: "mailto:support@tixgo.com"
        }
    ];

    return (
        <footer style={{ background: '#001f3f', color: 'white', padding: '60px 0 20px', fontFamily: "'Inter', sans-serif" }}>
            <div className="container">
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                    gap: '40px',
                    marginBottom: '50px'
                }}>
                    {/* Brand Info */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        <Link to="/" style={{ display: 'inline-block' }}>
                            <img src="/img/LOGOTIXGOO.png" alt="TixGo" style={{ height: '45px', objectFit: 'contain' }} />
                        </Link>
                        <p style={{ opacity: 0.8, lineHeight: '1.6', fontSize: '0.95rem', maxWidth: '300px' }}>
                            Platform pemesanan tiket kereta api terpercaya di Indonesia. Perjalanan aman, nyaman, dan praktis.
                        </p>
                        <div style={{ display: 'flex', gap: '15px' }}>
                            {socialLinks.map((link, idx) => (
                                <a
                                    key={idx}
                                    href={link.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={link.label}
                                    style={{
                                        color: 'white',
                                        opacity: 0.8,
                                        transition: 'all 0.3s',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        width: '40px',
                                        height: '40px',
                                        background: 'rgba(255,255,255,0.1)',
                                        borderRadius: '50%'
                                    }}
                                    onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--secondary)'; e.currentTarget.style.opacity = '1'; }}
                                    onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; e.currentTarget.style.opacity = '0.8'; }}
                                >
                                    {link.icon}
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h4 style={{ color: 'var(--secondary)', marginBottom: '20px', fontSize: '1.1rem' }}>Tautan Cepat</h4>
                        <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {quickLinks.map((link, idx) => (
                                <li key={idx}>
                                    <Link
                                        to={link.to}
                                        style={{ color: 'white', opacity: 0.7, fontSize: '0.95rem', transition: 'color 0.3s' }}
                                        onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--secondary)'; e.currentTarget.style.opacity = '1'; }}
                                        onMouseLeave={(e) => { e.currentTarget.style.color = 'white'; e.currentTarget.style.opacity = '0.7'; }}
                                    >
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Contact Info */}
                    <div>
                        <h4 style={{ color: 'var(--secondary)', marginBottom: '20px', fontSize: '1.1rem' }}>Hubungi Kami</h4>
                        <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '15px' }}>
                            {contactInfo.map((info, idx) => (
                                <li key={idx}>
                                    <a
                                        href={info.href}
                                        target={info.href.startsWith("http") ? "_blank" : "_self"}
                                        rel={info.href.startsWith("http") ? "noopener noreferrer" : ""}
                                        style={{ display: 'flex', gap: '12px', alignItems: 'center', color: 'white', opacity: 0.7, transition: 'opacity 0.3s' }}
                                        onMouseEnter={(e) => e.currentTarget.style.opacity = '1'}
                                        onMouseLeave={(e) => e.currentTarget.style.opacity = '0.7'}
                                    >
                                        <span style={{ color: 'var(--secondary)' }}>{info.icon}</span>
                                        <span style={{ fontSize: '0.95rem' }}>{info.text}</span>
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                <div style={{
                    borderTop: '1px solid rgba(255,255,255,0.1)',
                    paddingTop: '25px',
                    textAlign: 'center',
                    opacity: 0.6,
                    fontSize: '0.85rem'
                }}>
                    <p>&copy; {new Date().getFullYear()} TixGo - PT Kereta Api Indonesia (Persero). All rights reserved.</p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
