import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { Train, User, LogOut, Menu, X } from 'lucide-react';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/');
        setMobileMenuOpen(false);
    };

    const linkVariants = {
        hover: { scale: 1.05, color: 'var(--secondary)' },
        tap: { scale: 0.95 }
    };

    const closeMobileMenu = () => setMobileMenuOpen(false);

    return (
        <nav className="glass" style={{ position: 'sticky', top: 0, zIndex: 1000, padding: '15px 0' }}>
            <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                {/* Logo */}
                <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                >
                    <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <img
                            src="/img/LOGOTIXGOO.png"
                            alt="TixGo Logo"
                            style={{ height: '50px', objectFit: 'contain' }}
                        />
                    </Link>
                </motion.div>

                {/* Desktop Menu */}
                <div style={{
                    display: 'flex',
                    gap: '20px',
                    alignItems: 'center',
                }} className="desktop-menu">
                    <motion.div variants={linkVariants} whileHover="hover" whileTap="tap">
                        <Link to="/">Beranda</Link>
                    </motion.div>
                    <motion.div variants={linkVariants} whileHover="hover" whileTap="tap">
                        <Link to="/about">Tentang Kami</Link>
                    </motion.div>
                    <motion.div variants={linkVariants} whileHover="hover" whileTap="tap">
                        <Link to="/search">Pesan Tiket</Link>
                    </motion.div>
                    <motion.div variants={linkVariants} whileHover="hover" whileTap="tap">
                        <Link to="/services">Layanan</Link>
                    </motion.div>
                    <motion.div variants={linkVariants} whileHover="hover" whileTap="tap">
                        <Link to="/contact">Kontak</Link>
                    </motion.div>
                    {user ? (
                        <>
                            <motion.div variants={linkVariants} whileHover="hover" whileTap="tap">
                                {user.roles.includes('ROLE_ADMIN') ? (
                                    <Link to="/admin">Dashboard Admin</Link>
                                ) : (
                                    <Link to="/dashboard">Dashboard</Link>
                                )}
                            </motion.div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginLeft: '10px' }}>
                                <User size={20} />
                                <span>{user.username}</span>
                                <motion.button
                                    onClick={handleLogout}
                                    className="btn"
                                    style={{ padding: '8px', display: 'flex', alignItems: 'center' }}
                                    whileHover={{ scale: 1.1, backgroundColor: '#c62828' }}
                                    whileTap={{ scale: 0.9 }}
                                >
                                    <LogOut size={20} />
                                </motion.button>
                            </div>
                        </>
                    ) : (
                        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                            <Link to="/login" className="btn btn-primary" style={{ padding: '8px 20px' }}>Login</Link>
                        </motion.div>
                    )}
                </div>

                {/* Mobile Hamburger Button */}
                <motion.button
                    className="mobile-menu-button"
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    whileTap={{ scale: 0.9 }}
                    style={{
                        display: 'none',
                        background: 'var(--primary)',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        padding: '10px',
                        cursor: 'pointer'
                    }}
                >
                    {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                </motion.button>
            </div>

            {/* Mobile Menu */}
            <AnimatePresence>
                {mobileMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mobile-menu"
                        style={{
                            display: 'none',
                            overflow: 'hidden',
                            background: 'white',
                            borderTop: '1px solid #eee',
                            marginTop: '15px'
                        }}
                    >
                        <div style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '10px',
                            padding: '20px'
                        }}>
                            <Link to="/" onClick={closeMobileMenu} style={{ padding: '12px', borderRadius: '8px', background: '#f8f9fa' }}>
                                Beranda
                            </Link>
                            <Link to="/about" onClick={closeMobileMenu} style={{ padding: '12px', borderRadius: '8px', background: '#f8f9fa' }}>
                                Tentang Kami
                            </Link>
                            <Link to="/search" onClick={closeMobileMenu} style={{ padding: '12px', borderRadius: '8px', background: '#f8f9fa' }}>
                                Pesan Tiket
                            </Link>
                            <Link to="/services" onClick={closeMobileMenu} style={{ padding: '12px', borderRadius: '8px', background: '#f8f9fa' }}>
                                Layanan
                            </Link>
                            <Link to="/contact" onClick={closeMobileMenu} style={{ padding: '12px', borderRadius: '8px', background: '#f8f9fa' }}>
                                Kontak
                            </Link>
                            {user ? (
                                <>
                                    <Link
                                        to={user.roles.includes('ROLE_ADMIN') ? '/admin' : '/dashboard'}
                                        onClick={closeMobileMenu}
                                        style={{ padding: '12px', borderRadius: '8px', background: '#f8f9fa' }}
                                    >
                                        {user.roles.includes('ROLE_ADMIN') ? 'Dashboard Admin' : 'Dashboard'}
                                    </Link>
                                    <div style={{ padding: '12px', borderRadius: '8px', background: '#f8f9fa', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <User size={20} />
                                        <span>{user.username}</span>
                                    </div>
                                    <button
                                        onClick={handleLogout}
                                        className="btn"
                                        style={{
                                            padding: '12px',
                                            background: '#c62828',
                                            color: 'white',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            gap: '8px'
                                        }}
                                    >
                                        <LogOut size={20} /> Logout
                                    </button>
                                </>
                            ) : (
                                <Link to="/login" onClick={closeMobileMenu} className="btn btn-primary" style={{ padding: '12px', textAlign: 'center' }}>
                                    Login
                                </Link>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <style jsx>{`
                @media (max-width: 1023px) {
                    .desktop-menu {
                        display: none !important;
                    }
                    .mobile-menu-button {
                        display: flex !important;
                    }
                    .mobile-menu {
                        display: block !important;
                    }
                }
            `}</style>
        </nav>
    );
};

export default Navbar;
