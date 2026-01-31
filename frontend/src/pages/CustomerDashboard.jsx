import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import {
    LayoutDashboard, Search, Ticket, User as UserIcon, LogOut, MapPin, Calendar,
    Train, ChevronRight, Download, AlertCircle, RefreshCw, X, Check, CreditCard,
    Camera, ShieldCheck, Menu
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

import LogoImg from '../assets/logo_tixgoo.svg';
import './CustomerDashboard.css';

// Initialize Stripe
const stripePromise = loadStripe('pk_test_51StEdkCQHbYHU5hTfDB54f8TGh0lJzIVAZhNg2mJRAlju8kswlpUZRM4v4ljiAClWy5eFRGOL4RM0EYE9Zh9ICPn00gfP8ZnMU');

const CustomerDashboard = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('dashboard');
    const [bookings, setBookings] = useState([]);
    const [profile, setProfile] = useState({ username: '', email: '', fullName: '', phone: '', domicile: '', profilePicture: '' });
    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [sidebarOpen, setSidebarOpen] = useState(false);

    // Data Fetching
    useEffect(() => {
        if (user) {
            fetchProfile();
            fetchBookings();
            // Polling for all tabs to ensure realtime data across the dashboard
            const interval = setInterval(() => {
                fetchBookings(true);
            }, 3000); // Faster polling (3s) for better "realtime" feel
            return () => clearInterval(interval);
        }
    }, [user, activeTab]);

    const fetchProfile = async () => {
        try {
            const res = await api.get('/users/profile');
            setProfile(res.data);
        } catch (err) { console.error("Profile fetch error", err); }
    };

    const fetchBookings = async (silent = false) => {
        try {
            const res = await api.get('/history'); // Adjusted from /bookings/history
            setBookings(res.data);
        } catch (err) { if (!silent) console.error("Bookings fetch error", err); }
    };

    const handleLogout = () => setShowLogoutConfirm(true);

    const confirmLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="dashboard-container">
            {/* Mobile Menu Button */}
            <button
                className="mobile-menu-btn"
                onClick={() => setSidebarOpen(true)}
            >
                <Menu size={24} />
            </button>

            {/* Mobile Overlay */}
            <div
                className={`dashboard-overlay ${sidebarOpen ? 'active' : ''}`}
                onClick={() => setSidebarOpen(false)}
            ></div>

            {/* Sidebar */}
            <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
                <div style={{ padding: '30px 24px', borderBottom: '1px solid #f0f0f0' }}>
                    <div style={{ marginBottom: '30px' }}>
                        <img src="/img/LOGOTIXGOO.png" alt="LOGOTIXGOO" style={{ height: '50px', width: 'auto' }} />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ width: '48px', height: '48px', borderRadius: '50%', overflow: 'hidden', backgroundColor: '#e0f2fe' }}>
                            {profile.profilePicture ? (
                                <img src={profile.profilePicture} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            ) : (
                                <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', fontWeight: 'bold', color: '#0284c7' }}>
                                    {profile.username?.charAt(0).toUpperCase()}
                                </div>
                            )}
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <h4 style={{ margin: 0, color: '#0f172a', maxWidth: '150px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{profile.fullName || profile.username}</h4>
                            <span style={{ color: '#64748b', fontSize: '0.85rem' }}>Pelanggan</span>
                        </div>
                    </div>
                </div>

                <nav style={{ padding: '20px 10px', display: 'flex', flexDirection: 'column', gap: '5px' }}>
                    <NavItem icon={<LayoutDashboard size={20} />} label="Dashboard" active={activeTab === 'dashboard'} onClick={() => { setActiveTab('dashboard'); setSidebarOpen(false); }} />
                    <NavItem icon={<Search size={20} />} label="Pesan Tiket" active={activeTab === 'booking'} onClick={() => { setActiveTab('booking'); setSidebarOpen(false); }} />
                    <NavItem icon={<Ticket size={20} />} label="Tiket Saya" active={activeTab === 'tickets'} onClick={() => { setActiveTab('tickets'); setSidebarOpen(false); }} />
                    <NavItem icon={<UserIcon size={20} />} label="Profil Akun" active={activeTab === 'profile'} onClick={() => { setActiveTab('profile'); setSidebarOpen(false); }} />
                    <div style={{ height: '1px', backgroundColor: '#f0f0f0', margin: '10px 12px' }}></div>
                    <NavItem icon={<LogOut size={20} />} label="Logout" active={false} onClick={handleLogout} danger />
                </nav>
            </aside>

            {/* Main Content */}
            <main className="main-content">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={activeTab}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.3 }}
                        style={{ height: '100%' }}
                    >
                        {activeTab === 'dashboard' && <DashboardWelcome profile={profile} bookings={bookings} setActiveTab={setActiveTab} />}
                        {activeTab === 'booking' && <BookingSection fetchBookings={fetchBookings} setActiveTab={setActiveTab} />}
                        {activeTab === 'tickets' && <MyTicketsSection bookings={bookings} fetchBookings={fetchBookings} />}
                        {activeTab === 'profile' && <ProfileSection profile={profile} refreshProfile={fetchProfile} />}
                    </motion.div>
                </AnimatePresence>
            </main>

            {/* Logout Modal */}
            {showLogoutConfirm && (
                <div className="modal-overlay">
                    <div className="modal-content" style={{ maxWidth: '400px', textAlign: 'center' }}>
                        <div style={{ marginBottom: '20px', color: '#dc2626' }}><LogOut size={48} /></div>
                        <h3>Apakah yakin ingin keluar?</h3>
                        <p style={{ color: '#64748b', marginBottom: '30px' }}>Anda harus login kembali untuk mengakses akun.</p>
                        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
                            <button className="btn-secondary" onClick={() => setShowLogoutConfirm(false)}>Batal</button>
                            <button className="btn-primary" style={{ backgroundColor: '#dc2626', boxShadow: 'none' }} onClick={confirmLogout}>Ya, Keluar</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Success Booking Modal */}
            {showSuccessModal && (
                <div className="modal-overlay">
                    <div className="modal-content" style={{ maxWidth: '400px', textAlign: 'center', padding: '40px' }}>
                        <div style={{ width: '80px', height: '80px', background: '#dcfce7', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px', color: '#16a34a' }}>
                            <Check size={40} strokeWidth={3} />
                        </div>
                        <h2 style={{ fontSize: '24px', fontWeight: '800', color: '#0f172a', marginBottom: '12px' }}>Pemesanan Berhasil!</h2>
                        <p style={{ color: '#64748b', marginBottom: '32px', lineHeight: '1.6' }}>
                            Tiket Anda telah berhasil dibuat. Silakan selesaikan pembayaran di menu <strong>Tiket Saya</strong> untuk mendapatkan barcode.
                        </p>
                        <button className="btn-primary" style={{ width: '100%', justifyContent: 'center', py: '12px' }} onClick={() => setShowSuccessModal(false)}>
                            Lihat Tiket Saya
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

const NavItem = ({ icon, label, active, onClick, danger }) => (
    <button className={`nav-item ${active ? 'active' : ''} ${danger ? 'danger' : ''}`} onClick={onClick}>
        {icon}
        {label}
    </button>
);

const DashboardWelcome = ({ profile, bookings, setActiveTab }) => (
    <div className="content-padding">
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
            <div>
                <h1 style={{ fontSize: '28px', fontWeight: '800', color: '#1a1a1a', margin: 0 }}>Halo, {profile.fullName || profile.username}! 👋</h1>
                <p style={{ color: '#64748b', marginTop: '8px' }}>Mau pergi ke mana hari ini?</p>
            </div>
            <button className="btn-primary" onClick={() => setActiveTab('booking')}>
                <Search size={18} /> Cari Tiket Sekarang
            </button>
        </header>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px', marginBottom: '40px' }}>
            <StatCard icon={<Ticket color="#0284c7" />} label="Tiket Aktif" value={bookings.filter(b => b.status === 'PAID').length} />
            <StatCard icon={<CreditCard color="#ea580c" />} label="Menunggu Pembayaran" value={bookings.filter(b => b.status === 'PENDING').length} />
            <StatCard icon={<RefreshCw color="#16a34a" />} label="Total Perjalanan" value={bookings.length} />
        </div>
    </div>
);

const BookingSection = ({ fetchBookings, setActiveTab }) => {
    const [stations, setStations] = useState([]);
    const [allSchedules, setAllSchedules] = useState([]);
    const [searchParams, setSearchParams] = useState({ origin: '', destination: '', date: '' });
    const [filteredResults, setFilteredResults] = useState([]);
    const [loading, setLoading] = useState(true);
    const [seatAvailability, setSeatAvailability] = useState({});

    useEffect(() => {
        const initData = async () => {
            try {
                const [stationsRes, schedulesRes] = await Promise.all([
                    api.get('/public/stations'),
                    api.get('/public/schedules')
                ]);
                setStations(stationsRes.data);
                setAllSchedules(schedulesRes.data);
            } catch (err) {
                console.error("Initialization error", err);
            } finally {
                setLoading(false);
            }
        };
        initData();
    }, []);

    // Real-time filtering logic
    useEffect(() => {
        if (!searchParams.origin) {
            setFilteredResults([]);
            return;
        }

        const filtered = allSchedules.filter(sch => {
            const matchOrigin = sch.originStation.id.toString() === searchParams.origin;
            const matchDest = !searchParams.destination || sch.destinationStation.id.toString() === searchParams.destination;
            const matchDate = !searchParams.date || sch.departureTime.startsWith(searchParams.date);
            return matchOrigin && matchDest && matchDate;
        });

        setFilteredResults(filtered);

        // Fetch seats for filtered results
        filtered.forEach(sch => {
            fetchSeatsForSchedule(sch.id);
        });
    }, [searchParams, allSchedules]);

    const fetchSeatsForSchedule = async (scheduleId) => {
        try {
            const res = await api.get(`/public/schedules/${scheduleId}/seats`);
            setSeatAvailability(prev => ({ ...prev, [scheduleId]: res.data.length }));
        } catch (err) {
            console.error(`Error fetching seats for ${scheduleId}`, err);
        }
    };

    const handleRefreshSchedules = async () => {
        setLoading(true);
        try {
            const schedulesRes = await api.get('/public/schedules');
            setAllSchedules(schedulesRes.data);

            // Re-fetch seats for everything currently in filteredResults manually to ensure freshness
            const refreshPromises = filteredResults.map(sch => fetchSeatsForSchedule(sch.id));
            await Promise.all(refreshPromises);
        } catch (err) {
            console.error("Refresh error", err);
        } finally {
            setLoading(false);
        }
    };

    const [selectedSchedule, setSelectedSchedule] = useState(null);
    const [showSeatModal, setShowSeatModal] = useState(false);

    const openSeatSelection = (schedule) => {
        setSelectedSchedule(schedule);
        setShowSeatModal(true);
    };

    if (loading) return <div className="text-center" style={{ padding: '50px' }}><RefreshCw className="spin" /> Memuat data...</div>;

    return (
        <div className="content-padding">
            <h2 style={{ marginBottom: '24px', color: '#1e293b' }}>Pemesanan Tiket</h2>
            <div className="search-card">
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', alignItems: 'end' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <label className="input-label">Stasiun Asal</label>
                        <select
                            className="input-field"
                            value={searchParams.origin}
                            onChange={e => setSearchParams({ ...searchParams, origin: e.target.value })}
                        >
                            <option value="">Pilih Stasiun Asal</option>
                            {stations.map(s => <option key={s.id} value={s.id}>{s.name} ({s.code})</option>)}
                        </select>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <label className="input-label">Stasiun Tujuan (Opsional)</label>
                        <select
                            className="input-field"
                            value={searchParams.destination}
                            onChange={e => setSearchParams({ ...searchParams, destination: e.target.value })}
                        >
                            <option value="">Semua Tujuan</option>
                            {stations.map(s => <option key={s.id} value={s.id}>{s.name} ({s.code})</option>)}
                        </select>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <label className="input-label">Tanggal (Opsional)</label>
                        <input type="date" className="input-field"
                            value={searchParams.date} onChange={e => setSearchParams({ ...searchParams, date: e.target.value })} />
                    </div>
                </div>
            </div>

            <div style={{ marginTop: '30px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <h3>Jadwal Tersedia {searchParams.origin ? `(${filteredResults.length})` : ''}</h3>
                    <button className="btn-secondary" onClick={handleRefreshSchedules} style={{ padding: '8px 15px', display: 'flex', gap: '8px', fontSize: '0.85rem' }}>
                        <RefreshCw size={14} /> Refresh Jadwal
                    </button>
                </div>

                {searchParams.origin ? (
                    filteredResults.length > 0 ? (
                        filteredResults.map(sch => (
                            <div key={sch.id} className="result-card">
                                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr 0.3fr 1fr 1fr', alignItems: 'center' }}>
                                    <div>
                                        <h4 style={{ margin: 0 }}>{sch.train.name}</h4>
                                        <p className="muted" style={{ margin: '2px 0 5px', fontSize: '0.85rem' }}>{sch.train.serviceClass || 'Eksekutif'}</p>
                                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '4px 8px', background: '#f0f9ff', borderRadius: '6px', fontSize: '0.75rem', color: '#0369a1', fontWeight: '600' }}>
                                            <Check size={12} /> Tersedia: {Math.max(0, (sch.train?.capacity || 0) - (seatAvailability[sch.id] || 0))} / {sch.train?.capacity || 0} Kursi
                                        </div>
                                    </div>
                                    <div className="text-center">
                                        <div style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--primary)', marginBottom: '4px' }}>{sch.originStation.name}</div>
                                        <div className="time-text" style={{ fontSize: '1.1rem', fontWeight: '800' }}>{new Date(sch.departureTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                                        <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>{sch.originStation.code}</div>
                                    </div>
                                    <div className="text-center"><ChevronRight size={16} color="#cbd5e1" /></div>
                                    <div className="text-center">
                                        <div style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--primary)', marginBottom: '4px' }}>{sch.destinationStation.name}</div>
                                        <div className="time-text" style={{ fontSize: '1.1rem', fontWeight: '800' }}>{new Date(sch.arrivalTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                                        <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>{sch.destinationStation.code}</div>
                                    </div>
                                    <div className="text-right">
                                        <div className="price-text" style={{ fontSize: '1.2rem', fontWeight: '900', color: '#0f172a' }}>Rp {sch.price.toLocaleString()}</div>
                                        <button className="btn-primary"
                                            disabled={(sch.train.capacity || 0) - (seatAvailability[sch.id] || 0) <= 0}
                                            onClick={() => openSeatSelection(sch)}
                                            style={{ padding: '10px 16px', fontSize: '0.9rem', marginTop: '8px', width: '100%', justifyContent: 'center' }}
                                        >
                                            {(sch.train.capacity || 0) - (seatAvailability[sch.id] || 0) <= 0 ? 'Penuh' : 'Pilih Kursi'}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div style={{ textAlign: 'center', padding: '40px', background: '#f8fafc', borderRadius: '12px', border: '1px dashed #cbd5e1' }}>
                            <AlertCircle size={40} color="#94a3b8" style={{ marginBottom: '10px' }} />
                            <p style={{ color: '#64748b' }}>Tidak ada jadwal ditemukan untuk kriteria ini.</p>
                        </div>
                    )
                ) : (
                    <div style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
                        Pilih stasiun asal untuk memuat jadwal secara realtime.
                    </div>
                )}
            </div>

            {showSeatModal && selectedSchedule && (
                <SeatSelectionModal
                    schedule={selectedSchedule}
                    onClose={() => setShowSeatModal(false)}
                    onSuccess={() => {
                        setShowSeatModal(false);
                        fetchBookings();
                        setShowSuccessModal(true);
                        setActiveTab('tickets');
                    }}
                />
            )}
        </div>
    );
};

const SeatSelectionModal = ({ schedule, onClose, onSuccess }) => {
    const [takenSeats, setTakenSeats] = useState([]);
    const [selectedSeat, setSelectedSeat] = useState(null);
    const [passenger, setPassenger] = useState({ name: '', identityNumber: '', age: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchSeats();
        const interval = setInterval(fetchSeats, 3000);
        return () => clearInterval(interval);
    }, [schedule]);

    const fetchSeats = async () => {
        try {
            const res = await api.get(`/public/schedules/${schedule.id}/seats`);
            setTakenSeats(res.data);
        } catch (err) { console.error(err); }
    };

    const handleSelect = (seat) => {
        if (takenSeats.includes(seat)) return;
        setSelectedSeat(seat);
    };

    const handleBooking = async () => {
        if (!selectedSeat) return;
        if (!passenger.name || !passenger.identityNumber || !passenger.age) {
            setError('Harap isi semua data penumpang.');
            return;
        }
        setLoading(true);
        try {
            await api.post('/bookings', {
                scheduleId: schedule.id,
                passengers: [{
                    ...passenger,
                    seatNumber: selectedSeat
                }]
            });
            onSuccess();
        } catch (err) {
            setError(err.response?.data?.message || 'Gagal memesan tiket. Silakan coba lagi.');
        } finally {
            setLoading(false);
        }
    };

    const cols = ['A', 'B', 'C', 'D'];
    const rows = Math.ceil((schedule.train.capacity || 20) / cols.length);

    return (
        <div className="modal-overlay">
            <div className="modal-content" style={{ width: '420px', maxHeight: '85vh', display: 'flex', flexDirection: 'column', padding: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <h3 style={{ margin: 0 }}>Pilih Kursi</h3>
                    <button onClick={onClose} style={{ background: '#f1f5f9', border: 'none', borderRadius: '50%', width: '32px', height: '32px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><X size={18} /></button>
                </div>

                <div style={{ display: 'flex', gap: '15px', marginBottom: '20px', fontSize: '0.8rem', justifyContent: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <div style={{ width: '12px', height: '12px', background: '#fff', border: '1px solid #ddd', borderRadius: '3px' }}></div> Tersedia
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <div style={{ width: '12px', height: '12px', background: '#fee2e2', border: '1px solid #fca5a5', borderRadius: '3px' }}></div> Terisi
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <div style={{ width: '12px', height: '12px', background: '#0284c7', borderRadius: '3px' }}></div> Pilihan
                    </div>
                </div>

                <div style={{ marginBottom: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                            <label style={{ fontSize: '0.75rem', fontWeight: 'bold' }}>Nama Penumpang</label>
                            <input
                                type="text"
                                className="input-field"
                                style={{ padding: '8px' }}
                                value={passenger.name}
                                onChange={e => setPassenger({ ...passenger, name: e.target.value })}
                                placeholder="Nama lengkap"
                            />
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                            <label style={{ fontSize: '0.75rem', fontWeight: 'bold' }}>Nomor Identitas</label>
                            <input
                                type="text"
                                className="input-field"
                                style={{ padding: '8px' }}
                                value={passenger.identityNumber}
                                onChange={e => setPassenger({ ...passenger, identityNumber: e.target.value })}
                                placeholder="KTP/NIK"
                            />
                        </div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                        <label style={{ fontSize: '0.75rem', fontWeight: 'bold' }}>Usia</label>
                        <input
                            type="number"
                            className="input-field"
                            style={{ padding: '8px' }}
                            value={passenger.age}
                            onChange={e => setPassenger({ ...passenger, age: e.target.value })}
                            placeholder="Contoh: 25"
                        />
                    </div>
                </div>

                <div style={{ overflowY: 'auto', flex: 1, padding: '10px', background: '#f8fafc', borderRadius: '12px' }}>
                    {Array.from({ length: rows }).map((_, r) => (
                        <div key={r} style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginBottom: '10px' }}>
                            <div style={{ width: '20px', fontSize: '0.75rem', color: '#94a3b8', display: 'flex', alignItems: 'center' }}>{r + 1}</div>
                            {cols.map(c => {
                                const seatNum = `${r + 1}${c}`;
                                const isTaken = takenSeats.includes(seatNum);
                                const isSelected = selectedSeat === seatNum;
                                return (
                                    <button
                                        key={seatNum}
                                        disabled={isTaken}
                                        onClick={() => handleSelect(seatNum)}
                                        style={isTaken ? {
                                            background: '#fee2e2',
                                            color: '#ef4444',
                                            borderColor: '#fca5a5',
                                            cursor: 'not-allowed',
                                            textDecoration: 'line-through'
                                        } : isSelected ? {
                                            background: '#0284c7',
                                            color: '#fff',
                                            borderColor: '#0284c7'
                                        } : {}}
                                        className={`seat-btn ${isTaken ? 'taken' : ''} ${isSelected ? 'selected' : ''}`}
                                    >
                                        {c}
                                    </button>
                                );
                            })}
                        </div>
                    ))}
                </div>

                {error && (
                    <div style={{ marginTop: '15px', padding: '10px', background: '#fee2e2', color: '#dc2626', borderRadius: '8px', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <AlertCircle size={16} /> {error}
                    </div>
                )}

                <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <span style={{ color: '#64748b', fontSize: '0.85rem' }}>Kursi:</span>
                        <div style={{ fontSize: '1.1rem', fontWeight: '800', color: '#0f172a' }}>{selectedSeat || '-'}</div>
                    </div>
                    <button className="btn-primary" disabled={!selectedSeat || loading} onClick={handleBooking} style={{ minWidth: '140px' }}>
                        {loading ? 'Proses...' : 'Konfirmasi'}
                    </button>
                </div>
            </div>
        </div >
    );
};

const MyTicketsSection = ({ bookings, fetchBookings }) => {
    const [paymentModalBooking, setPaymentModalBooking] = useState(null);
    const [refundModalBooking, setRefundModalBooking] = useState(null);

    const handleDownloadPDF = async (booking) => {
        try {
            const response = await api.get(`/bookings/${booking.bookingCode}/download`, {
                responseType: 'blob'
            });

            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `TixGO_Ticket_${booking.bookingCode}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (err) {
            console.error("PDF Download error", err);
            alert("Gagal mengunduh tiket. Pastikan tiket sudah lunas.");
        }
    };

    return (
        <div className="content-padding">
            <h2 style={{ marginBottom: '24px' }}>Tiket Saya</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {bookings.map(booking => (
                    <div key={booking.id} id={`ticket-${booking.id}`}>
                        <TicketCard
                            booking={booking}
                            actions
                            onPay={() => setPaymentModalBooking(booking)}
                            onDownload={() => handleDownloadPDF(booking)}
                            onRequestRefund={() => setRefundModalBooking(booking)}
                        />
                    </div>
                ))}
            </div>
            {
                paymentModalBooking && (
                    <Elements stripe={stripePromise}>
                        <PaymentModal booking={paymentModalBooking} onClose={() => setPaymentModalBooking(null)} onSuccess={() => { setPaymentModalBooking(null); fetchBookings(); }} />
                    </Elements>
                )
            }
            {
                refundModalBooking && (
                    <RefundModal
                        booking={refundModalBooking}
                        onClose={() => setRefundModalBooking(null)}
                        onSuccess={() => {
                            setRefundModalBooking(null);
                            fetchBookings();
                            alert("Pengajuan refund berhasil dikirim!");
                        }}
                    />
                )
            }
        </div >
    );
};

const RefundModal = ({ booking, onClose, onSuccess }) => {
    const [reason, setReason] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!reason.trim()) {
            setError('Harap isi alasan refund.');
            return;
        }
        setLoading(true);
        setError(null);
        try {
            await api.post(`/bookings/${booking.bookingCode}/refund/request`, { reason });
            onSuccess();
        } catch (err) {
            setError(err.response?.data?.message || 'Gagal mengajukan refund.');
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay">
            <div className="modal-content" style={{ maxWidth: '450px', padding: '30px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' }}>
                    <h3 style={{ margin: 0 }}>Ajukan Refund</h3>
                    <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }}><X size={24} /></button>
                </div>

                <div style={{ background: '#f8fafc', padding: '15px', borderRadius: '12px', marginBottom: '20px', border: '1px solid #f1f5f9' }}>
                    <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Kode Booking</div>
                    <div style={{ fontWeight: '800', color: 'var(--primary)' }}>{booking.bookingCode}</div>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="form-group" style={{ marginBottom: '20px' }}>
                        <label className="input-label" style={{ marginBottom: '8px', display: 'block' }}>Alasan Refund</label>
                        <textarea
                            className="input-field"
                            rows="4"
                            placeholder="Jelaskan alasan Anda mengajukan refund..."
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            style={{ resize: 'none' }}
                        ></textarea>
                    </div>

                    {error && (
                        <div style={{ color: '#dc2626', background: '#fee2e2', padding: '10px 15px', borderRadius: '8px', marginBottom: '20px', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <AlertCircle size={16} /> {error}
                        </div>
                    )}

                    <div style={{ display: 'flex', gap: '10px' }}>
                        <button type="button" className="btn-secondary" onClick={onClose} style={{ flex: 1, justifyContent: 'center' }}>Batal</button>
                        <button type="submit" className="btn-primary" disabled={loading} style={{ flex: 1, justifyContent: 'center' }}>
                            {loading ? 'Mengirim...' : 'Kirim Pengajuan'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const PaymentModal = ({ booking, onClose, onSuccess }) => {
    const stripe = useStripe();
    const elements = useElements();
    const [error, setError] = useState(null);
    const [successMessage, setSuccessMessage] = useState(null);
    const [processing, setProcessing] = useState(false);

    const handleSubmit = async (event) => {
        event.preventDefault();
        setProcessing(true);
        setError(null);

        if (!stripe || !elements) return;

        // Stripe minimum check (~$0.50)
        if (booking.totalPrice < 8000) {
            setError(`Minimal pembayaran Stripe adalah Rp 8.000.`);
            setProcessing(false);
            return;
        }

        try {
            // 1. Initiate Payment on Backend
            const initRes = await api.post(`/bookings/${booking.bookingCode}/initiate-payment`);
            const { clientSecret, id } = initRes.data;

            // 2. Confirm Card Payment
            const result = await stripe.confirmCardPayment(clientSecret, {
                payment_method: {
                    card: elements.getElement(CardElement),
                    billing_details: { name: 'Customer' },
                }
            });

            if (result.error) {
                setError(result.error.message);
                setProcessing(false);
            } else {
                if (result.paymentIntent.status === 'succeeded') {
                    // 3. Confirm on Backend
                    await api.post(`/${booking.bookingCode}/confirm-payment`, null, { params: { stripeIntentId: id } });
                    setSuccessMessage('Pembayaran Berhasil! Tiket lunas.');
                    setTimeout(() => onSuccess(), 2000);
                }
            }
        } catch (err) {
            setError(err.response?.data || err.message);
            setProcessing(false);
        }
    };

    return (
        <div className="modal-overlay">
            <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="modal-content"
                style={{ maxWidth: '450px', padding: '30px' }}
            >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' }}>
                    <h3 style={{ margin: 0 }}>Pembayaran Aman</h3>
                    <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }}><X size={24} /></button>
                </div>

                <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '15px', marginBottom: '25px', border: '1px solid #f1f5f9' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                        <span style={{ color: '#64748b', fontSize: '0.9rem' }}>Kode Booking</span>
                        <strong style={{ color: 'var(--primary)' }}>{booking.bookingCode}</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.2rem' }}>
                        <span style={{ fontWeight: '600' }}>Total Bayar</span>
                        <strong style={{ color: 'var(--secondary)', fontWeight: '900' }}>Rp {booking.totalPrice.toLocaleString()}</strong>
                    </div>
                </div>

                <form onSubmit={handleSubmit}>
                    <label style={{ display: 'block', marginBottom: '10px', fontSize: '0.9rem', fontWeight: 'bold', color: '#1e293b' }}>Detail Kartu</label>
                    <div style={{ padding: '15px', border: '2px solid #e2e8f0', borderRadius: '12px', background: 'white', marginBottom: '20px' }}>
                        <CardElement options={{
                            style: {
                                base: { fontSize: '16px', color: '#424770', '::placeholder': { color: '#aab7c4' } }
                            }
                        }} />
                    </div>

                    <AnimatePresence>
                        {error && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                style={{ color: '#dc2626', background: '#fee2e2', padding: '10px 15px', borderRadius: '8px', marginBottom: '20px', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '8px' }}
                            >
                                <AlertCircle size={16} /> {error}
                            </motion.div>
                        )}
                        {successMessage && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                style={{ color: '#16a34a', background: '#dcfce7', padding: '10px 15px', borderRadius: '8px', marginBottom: '20px', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '8px' }}
                            >
                                <Check size={16} /> {successMessage}
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <button
                        type="submit"
                        disabled={!stripe || processing || successMessage}
                        className="btn-primary"
                        style={{ width: '100%', height: '52px', justifyContent: 'center', borderRadius: '12px', fontSize: '1rem' }}
                    >
                        {processing ? 'Memproses...' : successMessage ? 'Berhasil!' : 'Bayar Sekarang'}
                    </button>

                    <div style={{ textAlign: 'center', marginTop: '15px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', color: '#94a3b8', fontSize: '0.75rem' }}>
                        <ShieldCheck size={14} color="#16a34a" /> Pembayaran aman via Stripe
                    </div>
                </form>
            </motion.div>
        </div>
    );
};

const ProfileSection = ({ profile, refreshProfile }) => {
    const [formData, setFormData] = useState({ ...profile });
    const [status, setStatus] = useState({ type: '', message: '' });
    const fileInputRef = useRef();

    useEffect(() => setFormData({ ...profile }), [profile]);

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => setFormData({ ...formData, profilePicture: reader.result });
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus({ type: '', message: '' });
        try {
            const payload = {
                fullName: formData.fullName,
                phoneNumber: formData.phoneNumber,
                domicile: formData.domicile,
                profilePicture: formData.profilePicture
            };
            await api.put('/users/profile', payload);
            setStatus({ type: 'success', message: 'Profil berhasil diperbaharui ✨' });
            refreshProfile();
            setTimeout(() => setStatus({ type: '', message: '' }), 3000);
        } catch (err) {
            setStatus({ type: 'error', message: 'Gagal update profil. Coba lagi nanti.' });
        }
    };

    return (
        <div className="content-padding">
            <h2 style={{ marginBottom: '24px' }}>Profil Akun</h2>
            <div className="card">
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '30px', position: 'relative' }}>
                    <div style={{ width: '100px', height: '100px', borderRadius: '50%', overflow: 'hidden', backgroundColor: '#eee', marginBottom: '10px' }}>
                        {formData.profilePicture ? <img src={formData.profilePicture} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <UserIcon size={100} color="#ccc" />}
                    </div>
                    <button className="btn-secondary" onClick={() => fileInputRef.current.click()} style={{ padding: '5px 10px', fontSize: '0.8rem', display: 'flex', gap: '5px' }}>
                        <Camera size={14} /> Ganti Foto
                    </button>
                    <input type="file" ref={fileInputRef} hidden accept="image/*" onChange={handleImageUpload} />
                </div>

                {status.message && (
                    <div style={{
                        padding: '12px 20px',
                        borderRadius: '12px',
                        marginBottom: '20px',
                        background: status.type === 'success' ? '#dcfce7' : '#fee2e2',
                        color: status.type === 'success' ? '#16a34a' : '#dc2626',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        fontSize: '0.9rem',
                        fontWeight: '600'
                    }}>
                        {status.type === 'success' ? <Check size={18} /> : <AlertCircle size={18} />}
                        {status.message}
                    </div>
                )}

                <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                    <div className="form-group">
                        <label>Username</label>
                        <input className="input-field" value={formData.username} disabled style={{ background: '#f5f5f5' }} />
                    </div>
                    <div className="form-group">
                        <label>Email</label>
                        <input className="input-field" value={formData.email} disabled style={{ background: '#f5f5f5' }} />
                    </div>
                    <div className="form-group">
                        <label>Nama Lengkap</label>
                        <input name="fullName" className="input-field" value={formData.fullName || ''} onChange={handleChange} />
                    </div>
                    <div className="form-group">
                        <label>Nomor Telepon</label>
                        <input name="phoneNumber" className="input-field" value={formData.phoneNumber || ''} onChange={handleChange} />
                    </div>
                    <div className="form-group" style={{ gridColumn: '1/-1' }}>
                        <label>Alamat (Domisili)</label>
                        <textarea name="domicile" className="input-field" rows="3" value={formData.domicile || ''} onChange={handleChange}></textarea>
                    </div>
                    <button className="btn-primary" style={{ gridColumn: '1/-1' }}>Simpan Perubahan</button>
                </form>
            </div>
        </div>
    );
};

// ... Helpers ...
const StatCard = ({ icon, label, value }) => (
    <div className="stat-card" style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
        <div style={{ width: '56px', height: '56px', borderRadius: '14px', backgroundColor: '#f0f9ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {icon}
        </div>
        <div>
            <div style={{ fontSize: '32px', fontWeight: '800', color: '#1e293b', lineHeight: 1 }}>{value}</div>
            <div style={{ color: '#64748b', fontSize: '0.9rem', marginTop: '4px' }}>{label}</div>
        </div>
    </div>
);

const TicketCard = ({ booking, actions, onPay, onDownload, onRequestRefund }) => (
    <div className="ticket-card" style={{ borderLeft: `8px solid ${booking.status === 'PAID' ? '#16a34a' : booking.status === 'PENDING' ? '#ea580c' : booking.status === 'REFUND_PENDING' ? '#f59e0b' : booking.status === 'REFUNDED' ? '#10b981' : booking.status === 'REFUND_REJECTED' ? '#ef4444' : '#dc2626'}` }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
            <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '5px' }}>
                    <span style={{ fontSize: '0.8rem', fontWeight: '800', color: 'var(--primary)', background: '#eef6ff', padding: '2px 8px', borderRadius: '4px' }}>{booking.bookingCode}</span>
                    <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                        &bull; Dipesan pada {new Date(booking.createdAt).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}
                    </span>
                </div>
                <h3 style={{ margin: '0 0 5px 0', fontSize: '1.25rem' }}>{booking.schedule.train.name}</h3>
                <div style={{ fontSize: '0.85rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <span>Pemesan:</span>
                    <strong style={{ color: '#0f172a' }}>{booking.customer.fullName || booking.customer.username}</strong>
                </div>
            </div>
            <div style={{ padding: '6px 14px', borderRadius: '20px', background: booking.status === 'PAID' ? '#dcfce7' : booking.status === 'PENDING' ? '#ffedd5' : booking.status === 'REFUND_PENDING' ? '#fef3c7' : booking.status === 'REFUNDED' ? '#dcfce7' : booking.status === 'REFUND_REJECTED' ? '#fee2e2' : '#fee2e2', color: booking.status === 'PAID' ? '#16a34a' : booking.status === 'PENDING' ? '#ea580c' : booking.status === 'REFUND_PENDING' ? '#d97706' : booking.status === 'REFUNDED' ? '#10b981' : booking.status === 'REFUND_REJECTED' ? '#ef4444' : '#dc2626', fontWeight: '800', fontSize: '0.75rem', alignSelf: 'start', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                {booking.status === 'PAID' ? 'LUNAS' : booking.status === 'PENDING' ? 'MENUNGGU' : booking.status === 'REFUND_PENDING' ? 'MENUNGGU PERSETUJUAN' : booking.status === 'REFUNDED' ? 'REFUND DISETUJUI' : booking.status === 'REFUND_REJECTED' ? 'REFUND DITOLAK' : 'BATAL'}
            </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: '20px', marginBottom: '25px', padding: '15px 20px', background: '#f8fafc', borderRadius: '15px', border: '1px solid #f1f5f9' }}>
            <div>
                <div style={{ fontSize: '0.7rem', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 'bold', marginBottom: '4px' }}>Berangkat</div>
                <div style={{ fontSize: '1.1rem', fontWeight: '800' }}>{booking.schedule.originStation.name}</div>
                <div style={{ fontSize: '0.9rem', color: '#0284c7', fontWeight: '600' }}>{new Date(booking.schedule.departureTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', color: '#cbd5e1' }}>
                <ChevronRight size={24} />
            </div>
            <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '0.7rem', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 'bold', marginBottom: '4px' }}>Tiba</div>
                <div style={{ fontSize: '1.1rem', fontWeight: '800' }}>{booking.schedule.destinationStation.name}</div>
                <div style={{ fontSize: '0.9rem', color: '#0284c7', fontWeight: '600' }}>{new Date(booking.schedule.arrivalTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
            </div>
        </div>

        <div style={{ marginBottom: '20px' }}>
            <h4 style={{ fontSize: '0.9rem', color: '#1e293b', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '2px solid #f1f5f9', paddingBottom: '8px' }}>
                <UserIcon size={18} /> Rincian Penumpang ({booking.passengers?.length || 0})
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '10px' }}>
                {(booking.passengers && booking.passengers.length > 0) ? booking.passengers.map((p, idx) => (
                    <div key={idx} style={{ padding: '12px 18px', border: '1px solid #e2e8f0', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'white', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
                        <div>
                            <div style={{ fontSize: '1rem', fontWeight: '700', color: '#0f172a' }}>{p.name}</div>
                            <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Usia: <span style={{ color: '#0f172a', fontWeight: '600' }}>{p.age} thn</span> | NIK: <span style={{ color: '#0f172a', fontWeight: '600' }}>{p.identityNumber}</span></div>
                        </div>
                        <div style={{ textAlign: 'right', background: '#f0f9ff', padding: '5px 12px', borderRadius: '8px' }}>
                            <div style={{ fontSize: '0.65rem', color: '#0284c7', fontWeight: '800', textTransform: 'uppercase' }}>Kursi</div>
                            <div style={{ fontSize: '1.15rem', fontWeight: '900', color: '#0369a1' }}>{p.seatNumber}</div>
                        </div>
                    </div>
                )) : (
                    <div style={{ textAlign: 'center', padding: '10px', color: '#94a3b8', fontSize: '0.85rem', fontStyle: 'italic' }}>
                        Memuat data penumpang...
                    </div>
                )}
            </div>
        </div>

        {actions && (
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'space-between', alignItems: 'center', marginTop: '25px', borderTop: '2px solid #f1f5f9', paddingTop: '20px' }}>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 'bold' }}>Total Pembayaran</span>
                    <strong style={{ fontSize: '1.3rem', color: '#0f172a', fontWeight: '900' }}>Rp {booking.totalPrice.toLocaleString()}</strong>
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                    {booking.status === 'PAID' && (
                        <>
                            <button className="btn-secondary" onClick={onDownload} style={{ padding: '10px 18px', fontSize: '0.85rem', borderRadius: '10px', fontWeight: '700' }}>
                                <Download size={18} /> Download Tiket
                            </button>
                            <button onClick={onRequestRefund} style={{ padding: '10px 18px', fontSize: '0.85rem', borderRadius: '10px', fontWeight: '700', border: 'none', background: '#fee2e2', color: '#dc2626', cursor: 'pointer' }}>
                                Ajukan Refund
                            </button>
                        </>
                    )}
                    {booking.status === 'REFUND_PENDING' && (
                        <div style={{ fontSize: '0.85rem', color: '#d97706', fontWeight: '700', padding: '10px' }}>
                            Sedang diproses admin...
                        </div>
                    )}
                    {booking.status === 'PENDING' && (
                        <button className="btn-primary" onClick={onPay} style={{ padding: '10px 24px', fontSize: '0.85rem', borderRadius: '10px', fontWeight: '700' }}>
                            Bayar Sekarang
                        </button>
                    )}
                </div>
            </div>
        )}
    </div>
);

export default CustomerDashboard;
