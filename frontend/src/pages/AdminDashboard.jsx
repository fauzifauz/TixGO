import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import {
    Train, MapPin, Calendar, BarChart2,
    Plus, Edit, Trash, Settings, LogOut,
    Home, Users, Tag, CreditCard, ShieldCheck,
    ChevronDown, ChevronRight, FileText, Activity, Layout, X, Save, Ticket, User as UserIcon, AlertCircle, Download
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

// Responsive styles are handled in AdminDashboard.css (needs to be created/imported)
import './AdminDashboard.css';

// Hamburger Menu Icon Component
const MenuIcon = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <line x1="3" y1="12" x2="21" y2="12"></line>
        <line x1="3" y1="6" x2="21" y2="6"></line>
        <line x1="3" y1="18" x2="21" y2="18"></line>
    </svg>
);

// Sub-components for Sidebar
const MenuHeader = ({ id, icon: Icon, label, expandedMenus, toggleMenu }) => (
    <div
        onClick={() => toggleMenu(id)}
        style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '12px 20px', cursor: 'pointer', borderRadius: '12px',
            background: expandedMenus[id] ? '#f8f9fa' : 'transparent',
            marginBottom: '5px'
        }}
    >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Icon size={18} color="var(--primary)" />
            <span style={{ fontWeight: 700, fontSize: '0.85rem', color: '#333' }}>{label}</span>
        </div>
        {expandedMenus[id] ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
    </div>
);

const MenuItem = ({ id, label, icon: Icon, activeTab, setActiveTab }) => (
    <button
        onClick={() => setActiveTab(id)}
        style={{
            width: '100%', textAlign: 'left', padding: '10px 20px 10px 50px',
            borderRadius: '10px', transition: 'all 0.2s', border: 'none', cursor: 'pointer',
            background: activeTab === id ? 'var(--primary)' : 'transparent',
            color: activeTab === id ? 'white' : '#666',
            display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.85rem',
            fontWeight: activeTab === id ? 600 : 500
        }}
    >
        {Icon && <Icon size={14} />} {label}
    </button>
);

const AdminDashboard = () => {
    const [activeTab, setActiveTab] = useState('reports');
    const [expandedMenus, setExpandedMenus] = useState({ master: true, finance: false, users: false, monitoring: false });
    const [data, setData] = useState({ trains: [], stations: [], schedules: [], reports: { chartData: [] }, users: [], bookings: [] });
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [modalMode, setModalMode] = useState('add'); // 'add' or 'edit'
    const [currentItem, setCurrentItem] = useState(null);
    const [showDetailModal, setShowDetailModal] = useState(false);
    const [selectedBooking, setSelectedBooking] = useState(null);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const { logout, user, updateUser } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        loadData();

        let interval;
        if (activeTab === 'reports' || activeTab === 'dashboard') {
            interval = setInterval(() => {
                loadData(true);
            }, 5000); // 5s polling for near real-time updates
        }
        return () => clearInterval(interval);
    }, [activeTab]);

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 1024 * 1024) { // Limit to 1MB
                alert('Ukuran file terlalu besar. Maksimal 1MB.');
                return;
            }
            const reader = new FileReader();
            reader.onloadend = () => {
                setCurrentItem({ ...currentItem, profilePicture: reader.result });
            };
            reader.readAsDataURL(file);
        }
    };

    const toggleMenu = (menu) => {
        setExpandedMenus(prev => ({ ...prev, [menu]: !prev[menu] }));
    };

    const loadData = async (silent = false) => {
        if (!silent) setLoading(true);
        try {
            switch (activeTab) {
                case 'dashboard':
                case 'reports':
                    const reports = await api.get('/admin/reports/sales');
                    setData(prev => ({ ...prev, reports: reports.data || { chartData: [] } }));
                    break;
                case 'trains':
                    const trains = await api.get('/admin/trains');
                    setData(prev => ({ ...prev, trains: trains.data }));
                    break;
                case 'stations':
                    const stations = await api.get('/public/stations');
                    setData(prev => ({ ...prev, stations: stations.data }));
                    break;
                case 'schedules':
                    const schedules = await api.get('/admin/schedules');
                    setData(prev => ({ ...prev, schedules: schedules.data }));
                    break;
                case 'users':
                    const users = await api.get('/admin/users');
                    setData(prev => ({ ...prev, users: users.data }));
                    break;
                // promo case removed
                case 'bookings':
                    const bookings = await api.get('/admin/bookings');
                    setData(prev => ({ ...prev, bookings: bookings.data }));
                    break;
                case 'profile':
                    // Profile tab doesn't need to load any data, just clear loading state
                    break;

                default:
                    break;
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        try {
            let endpoint = '';
            if (activeTab === 'trains') endpoint = '/admin/trains';
            else if (activeTab === 'stations') endpoint = '/admin/stations';
            else if (activeTab === 'schedules') endpoint = '/admin/schedules';
            // promo endpoint logic removed
            else if (activeTab === 'users') endpoint = '/admin/users';
            if (activeTab === 'profile') {
                const response = await api.put('/admin/users/profile', currentItem);
                updateUser(response.data);
                alert('Profil berhasil diperbarui.');
                setShowModal(false);
                return;
            }

            if (modalMode === 'add') {
                await api.post(endpoint, currentItem);
            } else {
                await api.put(`${endpoint}/${currentItem.id}`, currentItem);
            }
            setShowModal(false);
            loadData();
            alert('Data berhasil disimpan!');
        } catch (err) {
            console.error('Save error details:', err.response?.data);
            const errorMsg = err.response?.data?.message || err.response?.data || err.message || 'Kesalahan Server';
            alert('Gagal menyimpan data: ' + (typeof errorMsg === 'object' ? JSON.stringify(errorMsg) : errorMsg));
        }
    };

    const deleteItem = async (type, id) => {
        if (!window.confirm('Hapus data ini?')) return;
        try {
            await api.delete(`/admin/${type}/${id}`);
            loadData();
        } catch (err) {
            alert('Gagal menghapus data.');
        }
    };

    const openModal = (mode, item = null) => {
        setModalMode(mode);
        if (mode === 'add') {
            if (activeTab === 'trains') setCurrentItem({ code: '', name: '', type: '', serviceClass: 'Ekonomi', capacity: 0 });
            else if (activeTab === 'stations') setCurrentItem({ code: '', name: '', location: '' });
            else if (activeTab === 'schedules') setCurrentItem({ train: null, originStation: null, destinationStation: null, departureTime: '', arrivalTime: '', price: 0 });
            // promo initial state removed
            else if (activeTab === 'users') setCurrentItem({ username: '', email: '', role: 'CUSTOMER', password: '', phoneNumber: '', domicile: '', profilePicture: '', enabled: true });
            else if (activeTab === 'profile') setCurrentItem({
                username: user?.username || '',
                email: user?.email || '',
                phoneNumber: user?.phoneNumber || '',
                domicile: user?.domicile || '',
                profilePicture: user?.profilePicture || '',
                password: ''
            });
        } else {
            setCurrentItem(item);
        }
        setShowModal(true);
    };

    // Modal Component
    const renderModal = () => (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100 }}>
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="card admin-modal" style={{ width: '500px', padding: '30px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' }}>
                    <h3 style={{ margin: 0 }}>
                        {activeTab === 'profile' ? 'Pengaturan Profil' : `${modalMode === 'add' ? 'Tambah' : 'Edit'} ${activeTab === 'trains' ? 'Kereta' : activeTab === 'stations' ? 'Stasiun' : activeTab === 'users' ? 'Pengguna' : 'Data'}`}
                    </h3>
                    <X cursor="pointer" onClick={() => setShowModal(false)} />
                </div>
                <form onSubmit={handleSave} className="admin-form-grid" style={{ display: 'grid', gap: '15px' }}>
                    {(activeTab === 'users' || activeTab === 'profile') && (
                        <>
                            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                                <div style={{ width: '60px', height: '60px', borderRadius: '10px', overflow: 'hidden', background: '#f0f0f0', border: '1px solid #ddd' }}>
                                    {currentItem.profilePicture ? <img src={currentItem.profilePicture} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <UserIcon size={30} style={{ margin: '15px', color: '#ccc' }} />}
                                </div>
                                <label className="btn" style={{ cursor: 'pointer', textAlign: 'center', background: '#eee', color: '#333', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <Plus size={14} /> Unggah Foto
                                    <input type="file" accept="image/*" onChange={handleFileChange} style={{ display: 'none' }} />
                                </label>
                            </div>
                            <input className="btn" placeholder="Username" value={currentItem.username} onChange={e => setCurrentItem({ ...currentItem, username: e.target.value })} />
                            <input className="btn" placeholder="Email" value={currentItem.email} onChange={e => setCurrentItem({ ...currentItem, email: e.target.value })} />
                            <input className="btn" placeholder="No. Telepon" value={currentItem.phoneNumber} onChange={e => setCurrentItem({ ...currentItem, phoneNumber: e.target.value })} />
                            <input className="btn" placeholder="Domisili" value={currentItem.domicile} onChange={e => setCurrentItem({ ...currentItem, domicile: e.target.value })} />
                            {activeTab === 'users' && (
                                <select className="btn" value={currentItem.role} onChange={e => setCurrentItem({ ...currentItem, role: e.target.value })}>
                                    <option value="CUSTOMER">Customer</option>
                                    <option value="ADMIN">Admin</option>
                                </select>
                            )}
                            <input className="btn" type="password" placeholder={activeTab === 'profile' ? "Password Baru (Kosongkan jika tidak ubah)" : "Password"} value={currentItem.password} onChange={e => setCurrentItem({ ...currentItem, password: e.target.value })} />
                        </>
                    )}
                    {activeTab === 'trains' && (
                        <>
                            <input className="btn" placeholder="Kode Kereta" value={currentItem.code} onChange={e => setCurrentItem({ ...currentItem, code: e.target.value })} />
                            <input className="btn" placeholder="Nama Kereta" value={currentItem.name} onChange={e => setCurrentItem({ ...currentItem, name: e.target.value })} />
                            <input className="btn" placeholder="Tipe (e.g. KRL, Intercity)" value={currentItem.type} onChange={e => setCurrentItem({ ...currentItem, type: e.target.value })} />
                            <select className="btn" value={currentItem.serviceClass} onChange={e => setCurrentItem({ ...currentItem, serviceClass: e.target.value })}>
                                <option value="Ekonomi">Ekonomi</option>
                                <option value="Bisnis">Bisnis</option>
                                <option value="Eksekutif">Eksekutif</option>
                                <option value="Luxury">Luxury</option>
                            </select>
                            <input className="btn" type="number" placeholder="Kapasitas" value={currentItem.capacity} onChange={e => setCurrentItem({ ...currentItem, capacity: parseInt(e.target.value) })} />
                        </>
                    )}
                    {activeTab === 'stations' && (
                        <>
                            <input className="btn" placeholder="Kode Stasiun" value={currentItem.code} onChange={e => setCurrentItem({ ...currentItem, code: e.target.value })} />
                            <input className="btn" placeholder="Nama Stasiun" value={currentItem.name} onChange={e => setCurrentItem({ ...currentItem, name: e.target.value })} />
                            <input className="btn" placeholder="Lokasi (Kota)" value={currentItem.location} onChange={e => setCurrentItem({ ...currentItem, location: e.target.value })} />
                        </>
                    )}
                    {activeTab === 'schedules' && (
                        <>
                            <select className="btn" value={currentItem.train?.id || ''} onChange={e => setCurrentItem({ ...currentItem, train: { id: e.target.value } })}>
                                <option value="">Pilih Kereta</option>
                                {data.trains.map(t => <option key={t.id} value={t.id}>{t.name} ({t.code})</option>)}
                            </select>
                            <select className="btn" value={currentItem.originStation?.id || ''} onChange={e => setCurrentItem({ ...currentItem, originStation: { id: e.target.value } })}>
                                <option value="">Pilih Stasiun Asal</option>
                                {data.stations.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                            </select>
                            <select className="btn" value={currentItem.destinationStation?.id || ''} onChange={e => setCurrentItem({ ...currentItem, destinationStation: { id: e.target.value } })}>
                                <option value="">Pilih Stasiun Tujuan</option>
                                {data.stations.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                            </select>
                            <input className="btn" type="datetime-local" value={currentItem.departureTime} onChange={e => setCurrentItem({ ...currentItem, departureTime: e.target.value })} />
                            <input className="btn" type="datetime-local" value={currentItem.arrivalTime} onChange={e => setCurrentItem({ ...currentItem, arrivalTime: e.target.value })} />
                            <input className="btn" type="number" placeholder="Harga" value={currentItem.price} onChange={e => setCurrentItem({ ...currentItem, price: parseFloat(e.target.value) })} />
                        </>
                    )}
                    {/* promo form removed */}
                    <button className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginTop: '10px' }}>
                        <Save size={18} /> Simpan Perubahan
                    </button>
                </form>
            </motion.div>
        </div>
    );

    const renderDetailModal = () => (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100 }}>
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="card admin-modal" style={{ width: '800px', maxHeight: '95vh', overflowY: 'auto', padding: '30px', position: 'relative' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px', borderBottom: '1px solid #eee', paddingBottom: '15px' }}>
                    <h3 style={{ margin: 0 }}>Detail Pemesanan #{selectedBooking.id}</h3>
                    <X cursor="pointer" onClick={() => setShowDetailModal(false)} />
                </div>

                <div className="admin-form-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '30px' }}>
                    <div className="card" style={{ background: '#f8fafc', border: 'none', padding: '15px' }}>
                        <h4 style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--primary)' }}><UserIcon size={18} /> Info Pelanggan</h4>
                        <div style={{ fontSize: '0.85rem', lineHeight: '1.6' }}>
                            <div><strong>Username:</strong> {selectedBooking.customer?.username || '-'}</div>
                            <div><strong>Nama:</strong> {selectedBooking.customer?.fullName || '-'}</div>
                            <div><strong>Email:</strong> {selectedBooking.customer?.email || '-'}</div>
                            <div><strong>Telepon:</strong> {selectedBooking.customer?.phoneNumber || '-'}</div>
                        </div>
                    </div>
                    <div className="card" style={{ background: '#f8fafc', border: 'none', padding: '15px' }}>
                        <h4 style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--primary)' }}><Ticket size={18} /> Info Tiket</h4>
                        <div style={{ fontSize: '0.85rem', lineHeight: '1.6' }}>
                            <div><strong>Kode Booking:</strong> <span style={{ color: 'var(--primary)', fontWeight: 800 }}>{selectedBooking.bookingCode}</span></div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', margin: '5px 0' }}>
                                <strong>Status:</strong>
                                <span style={{ padding: '2px 10px', borderRadius: '12px', fontSize: '0.7rem', ...getStatusStyle(selectedBooking.status) }}>
                                    {selectedBooking.status}
                                </span>
                            </div>
                            <div><strong>Waktu Pesan:</strong> {new Date(selectedBooking.createdAt).toLocaleString()}</div>
                        </div>
                    </div>
                </div>

                <div className="card" style={{ background: '#f8fafc', border: 'none', marginBottom: '30px', padding: '20px' }}>
                    <h4 style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--primary)' }}><Train size={18} /> Detail Perjalanan</h4>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center', gap: '20px', textAlign: 'center' }}>
                        <div>
                            <div style={{ fontWeight: 800, fontSize: '1.1rem', color: '#1e293b' }}>{selectedBooking.schedule?.originStation?.name || '-'}</div>
                            <div style={{ color: '#64748b', fontSize: '0.8rem' }}>{selectedBooking.schedule?.departureTime ? new Date(selectedBooking.schedule.departureTime).toLocaleString() : '-'}</div>
                        </div>
                        <ChevronRight size={24} color="#94a3b8" />
                        <div>
                            <div style={{ fontWeight: 800, fontSize: '1.1rem', color: '#1e293b' }}>{selectedBooking.schedule?.destinationStation?.name || '-'}</div>
                            <div style={{ color: '#64748b', fontSize: '0.8rem' }}>{selectedBooking.schedule?.arrivalTime ? new Date(selectedBooking.schedule.arrivalTime).toLocaleString() : '-'}</div>
                        </div>
                    </div>
                    <div style={{ textAlign: 'center', marginTop: '15px', color: '#475569', fontSize: '0.9rem' }}>
                        <strong>Kereta:</strong> {selectedBooking.schedule?.train?.name || '-'} ({selectedBooking.schedule?.train?.serviceClass || '-'})
                    </div>
                </div>

                <div style={{ marginBottom: '30px' }}>
                    <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '15px', color: 'var(--primary)' }}><Users size={18} /> Daftar Penumpang</h4>
                    <table style={{ width: '100%', borderCollapse: 'collapse', background: 'white', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                        <thead style={{ background: '#f1f5f9' }}>
                            <tr>
                                <th style={{ padding: '12px', textAlign: 'left', fontSize: '0.8rem', color: '#475569' }}>Nama</th>
                                <th style={{ padding: '12px', textAlign: 'left', fontSize: '0.8rem', color: '#475569' }}>Identitas</th>
                                <th style={{ padding: '12px', textAlign: 'center', fontSize: '0.8rem', color: '#475569' }}>Kursi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {selectedBooking.passengers?.map((p, idx) => (
                                <tr key={idx} style={{ borderTop: '1px solid #f1f5f9' }}>
                                    <td style={{ padding: '12px', fontSize: '0.85rem', fontWeight: 500 }}>{p.name} ({p.age} th)</td>
                                    <td style={{ padding: '12px', fontSize: '0.85rem', color: '#64748b' }}>{p.identityNumber}</td>
                                    <td style={{ padding: '12px', textAlign: 'center', fontWeight: 700, color: 'var(--primary)' }}>{p.seatNumber}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {selectedBooking.status === 'REFUND_PENDING' && (
                    <div className="card" style={{ background: '#fff7ed', border: '1px solid #fed7aa', marginBottom: '30px', padding: '15px' }}>
                        <h4 style={{ marginTop: 0, color: '#9a3412', display: 'flex', alignItems: 'center', gap: '8px' }}><AlertCircle size={18} /> Alasan Refund</h4>
                        <p style={{ fontStyle: 'italic', color: '#431407', margin: '10px 0 0', lineHeight: '1.5', fontSize: '0.9rem' }}>
                            "{selectedBooking.refundReason || 'Tidak ada alasan diberikan.'}"
                        </p>
                    </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #eee', paddingTop: '20px', marginTop: 'auto' }}>
                    <div>
                        <div style={{ color: '#64748b', fontSize: '0.8rem', marginBottom: '4px' }}>Total Pembayaran:</div>
                        <div style={{ fontSize: '1.6rem', fontWeight: 900, color: 'var(--primary)' }}>Rp {selectedBooking.totalPrice?.toLocaleString()}</div>
                    </div>
                    <div style={{ display: 'flex', gap: '12px' }}>
                        <button className="btn" style={{ background: '#f1f5f9', color: '#475569', fontWeight: 600, padding: '10px 20px' }} onClick={() => setShowDetailModal(false)}>Tutup</button>
                        {selectedBooking.status === 'REFUND_PENDING' && (
                            <>
                                <button
                                    onClick={async () => {
                                        if (window.confirm("Setujui refund ini?")) {
                                            try {
                                                await api.post(`/admin/bookings/${selectedBooking.bookingCode}/refund/approve`);
                                                loadData();
                                                setShowDetailModal(false);
                                                alert("Refund berhasil disetujui!");
                                            } catch (err) { alert("Gagal menyetujui refund."); }
                                        }
                                    }}
                                    className="btn"
                                    style={{ background: '#16a34a', color: 'white', fontWeight: 700, padding: '10px 20px' }}
                                >
                                    Setuju
                                </button>
                                <button
                                    onClick={async () => {
                                        if (window.confirm("Tolak refund ini?")) {
                                            try {
                                                await api.post(`/admin/bookings/${selectedBooking.bookingCode}/refund/reject`);
                                                loadData();
                                                setShowDetailModal(false);
                                                alert("Refund berhasil ditolak!");
                                            } catch (err) { alert("Gagal menolak refund."); }
                                        }
                                    }}
                                    className="btn"
                                    style={{ background: '#dc2626', color: 'white', fontWeight: 700, padding: '10px 20px' }}
                                >
                                    Tidak Setuju
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </motion.div>
        </div>
    );

    // Page Renderers
    const renderTrains = () => (
        <div className="fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                <h2 style={{ margin: 0 }}>Manajemen Armada Kereta</h2>
                <button onClick={() => openModal('add')} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Plus size={20} /> Tambah Kereta
                </button>
            </div>
            <div className="card admin-table-container" style={{ padding: 0, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead style={{ background: '#f8f9fa', textAlign: 'left' }}>
                        <tr>
                            <th style={{ padding: '15px' }}>Kode</th>
                            <th style={{ padding: '15px' }}>Nama</th>
                            <th style={{ padding: '15px' }}>Tipe</th>
                            <th style={{ padding: '15px' }}>Kelas</th>
                            <th style={{ padding: '15px' }}>Kapasitas</th>
                            <th style={{ padding: '15px' }}>Aksi</th>
                        </tr>
                    </thead>
                    <tbody>
                        {data.trains.map(t => (
                            <tr key={t.id} style={{ borderTop: '1px solid #eee' }}>
                                <td style={{ padding: '15px', fontWeight: 600 }}>{t.code}</td>
                                <td style={{ padding: '15px' }}>{t.name}</td>
                                <td style={{ padding: '15px' }}>{t.type}</td>
                                <td style={{ padding: '15px' }}>{t.serviceClass}</td>
                                <td style={{ padding: '15px' }}>{t.capacity}</td>
                                <td style={{ padding: '15px', display: 'flex', gap: '10px' }}>
                                    <button onClick={() => openModal('edit', t)} className="btn" style={{ padding: '5px' }}><Edit size={14} /></button>
                                    <button onClick={() => deleteItem('trains', t.id)} className="btn" style={{ padding: '5px', color: '#c62828' }}><Trash size={14} /></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );

    const renderStations = () => (
        <div className="fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                <h2 style={{ margin: 0 }}>Manajemen Stasiun</h2>
                <button onClick={() => openModal('add')} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Plus size={20} /> Tambah Stasiun
                </button>
            </div>
            <div className="card admin-table-container" style={{ padding: 0, border: 'none' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead style={{ background: '#f8f9fa', textAlign: 'left' }}>
                        <tr>
                            <th style={{ padding: '15px' }}>Kode</th>
                            <th style={{ padding: '15px' }}>Nama Stasiun</th>
                            <th style={{ padding: '15px' }}>Lokasi</th>
                            <th style={{ padding: '15px' }}>Aksi</th>
                        </tr>
                    </thead>
                    <tbody>
                        {data.stations.map(s => (
                            <tr key={s.id} style={{ borderTop: '1px solid #eee' }}>
                                <td style={{ padding: '15px', fontWeight: 600 }}>{s.code}</td>
                                <td style={{ padding: '15px' }}>{s.name}</td>
                                <td style={{ padding: '15px' }}>{s.location}</td>
                                <td style={{ padding: '15px', display: 'flex', gap: '10px' }}>
                                    <button onClick={() => openModal('edit', s)} className="btn" style={{ padding: '5px' }}><Edit size={14} /></button>
                                    <button onClick={() => deleteItem('stations', s.id)} className="btn" style={{ padding: '5px', color: '#c62828' }}><Trash size={14} /></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );

    const renderSchedules = () => (
        <div className="fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                <h2 style={{ margin: 0 }}>Jadwal Perjalanan Kereta</h2>
                <button onClick={() => openModal('add')} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Plus size={20} /> Buat Jadwal Baru
                </button>
            </div>
            <div className="card admin-table-container" style={{ padding: 0, border: 'none' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead style={{ background: '#f8f9fa', textAlign: 'left' }}>
                        <tr>
                            <th style={{ padding: '15px' }}>Kereta</th>
                            <th style={{ padding: '15px' }}>Rute</th>
                            <th style={{ padding: '15px' }}>Keberangkatan</th>
                            <th style={{ padding: '15px' }}>Kedatangan</th>
                            <th style={{ padding: '15px' }}>Harga</th>
                            <th style={{ padding: '15px' }}>Aksi</th>
                        </tr>
                    </thead>
                    <tbody>
                        {data.schedules.map(sc => (
                            <tr key={sc.id} style={{ borderTop: '1px solid #eee' }}>
                                <td style={{ padding: '15px', fontWeight: 600 }}>{sc.train?.name}</td>
                                <td style={{ padding: '15px' }}>{sc.originStation?.name} → {sc.destinationStation?.name}</td>
                                <td style={{ padding: '15px' }}>{new Date(sc.departureTime).toLocaleString()}</td>
                                <td style={{ padding: '15px' }}>{new Date(sc.arrivalTime).toLocaleString()}</td>
                                <td style={{ padding: '15px', fontWeight: 700, color: 'var(--primary)' }}>Rp {sc.price.toLocaleString()}</td>
                                <td style={{ padding: '15px', display: 'flex', gap: '10px' }}>
                                    <button onClick={() => openModal('edit', sc)} className="btn" style={{ padding: '5px' }}><Edit size={14} /></button>
                                    <button onClick={() => deleteItem('schedules', sc.id)} className="btn" style={{ padding: '5px', color: '#c62828' }}><Trash size={14} /></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );

    // renderPromos removed

    const renderBookings = () => (
        <div className="fade-in">
            <h2 style={{ marginBottom: '30px' }}>Manajemen Pemesanan Tiket</h2>
            <div className="card admin-table-container" style={{ padding: 0, border: 'none' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead style={{ background: '#f8f9fa', textAlign: 'left' }}>
                        <tr>
                            <th style={{ padding: '15px' }}>ID Booking</th>
                            <th style={{ padding: '15px' }}>Pelanggan</th>
                            <th style={{ padding: '15px' }}>Kereta</th>
                            <th style={{ padding: '15px' }}>Total Bayar</th>
                            <th style={{ padding: '15px' }}>Status</th>
                            <th style={{ padding: '15px' }}>Aksi</th>
                        </tr>
                    </thead>
                    <tbody>
                        {data.bookings?.map(b => (
                            <tr key={b.id} style={{ borderTop: '1px solid #eee' }}>
                                <td style={{ padding: '15px', fontWeight: 600 }}>#{b.id}</td>
                                <td style={{ padding: '15px' }}>{b.customer?.username}</td>
                                <td style={{ padding: '15px' }}>{b.schedule?.train?.name}</td>
                                <td style={{ padding: '15px' }}>Rp {b.totalPrice.toLocaleString()}</td>
                                <td style={{ padding: '15px' }}>
                                    <span style={{ padding: '4px 10px', borderRadius: '15px', fontSize: '0.75rem', ...getStatusStyle(b.status) }}>
                                        {b.status}
                                    </span>
                                </td>
                                <td style={{ padding: '15px' }}>
                                    <div style={{ display: 'flex', gap: '8px' }}>
                                        <button
                                            onClick={() => { setSelectedBooking(b); setShowDetailModal(true); }}
                                            className="btn"
                                            style={{ fontSize: '0.75rem', background: '#f1f5f9', color: '#475569' }}
                                        >
                                            Detail
                                        </button>
                                        {b.status === 'REFUND_PENDING' && (
                                            <>
                                                <button
                                                    onClick={async () => {
                                                        if (window.confirm("Setujui refund ini? Pelanggan akan menerima notifikasi email.")) {
                                                            try {
                                                                await api.post(`/admin/bookings/${b.bookingCode}/refund/approve`);
                                                                loadData();
                                                                alert("Refund disetujui!");
                                                            } catch (err) { alert("Gagal memproses."); }
                                                        }
                                                    }}
                                                    className="btn"
                                                    style={{ fontSize: '0.75rem', background: '#dcfce7', color: '#16a34a', fontWeight: 700 }}
                                                >
                                                    Setuju
                                                </button>
                                                <button
                                                    onClick={async () => {
                                                        if (window.confirm("Tolak refund ini? Pelanggan akan menerima notifikasi email.")) {
                                                            try {
                                                                await api.post(`/admin/bookings/${b.bookingCode}/refund/reject`);
                                                                loadData();
                                                                alert("Refund ditolak!");
                                                            } catch (err) { alert("Gagal memproses."); }
                                                        }
                                                    }}
                                                    className="btn"
                                                    style={{ fontSize: '0.75rem', background: '#fee2e2', color: '#dc2626', fontWeight: 700 }}
                                                >
                                                    Tidak Setuju
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );

    const getStatusStyle = (status) => {
        switch (status) {
            case 'PAID': return { background: '#e8f5e9', color: '#2e7d32' };
            case 'PENDING': return { background: '#fff3e0', color: '#e65100' };
            case 'CANCELED': return { background: '#ffebee', color: '#c62828' };
            case 'REFUND_PENDING': return { background: '#fef3c7', color: '#d97706' };
            case 'REFUNDED': return { background: '#dcfce7', color: '#10b981' };
            case 'REFUND_REJECTED': return { background: '#fee2e2', color: '#ef4444' };
            default: return { background: '#f5f5f5', color: '#757575' };
        }
    };

    const generatePDF = async () => {
        try {
            // Fetch fresh real-time data
            const response = await api.get('/admin/reports/sales');
            const reportData = response.data;

            const pdf = new jsPDF('p', 'mm', 'a4');
            const pageWidth = pdf.internal.pageSize.getWidth();
            const pageHeight = pdf.internal.pageSize.getHeight();
            let yPos = 20;

            // Header
            pdf.setFillColor(0, 47, 95); // Primary color
            pdf.rect(0, 0, pageWidth, 40, 'F');
            pdf.setTextColor(255, 255, 255);
            pdf.setFontSize(24);
            pdf.setFont('helvetica', 'bold');
            pdf.text('TixGo', 20, 20);
            pdf.setFontSize(12);
            pdf.setFont('helvetica', 'normal');
            pdf.text('Laporan Operasional & Statistik Penjualan', 20, 30);

            // Generation timestamp
            pdf.setFontSize(9);
            const now = new Date();
            pdf.text(`Digenerate: ${now.toLocaleString('id-ID')}`, pageWidth - 20, 30, { align: 'right' });

            yPos = 50;

            // Summary Statistics Section
            pdf.setTextColor(0, 0, 0);
            pdf.setFontSize(14);
            pdf.setFont('helvetica', 'bold');
            pdf.text('Ringkasan Statistik', 20, yPos);
            yPos += 10;

            // Summary boxes
            const boxWidth = (pageWidth - 50) / 3;
            const boxHeight = 30;
            const boxY = yPos;

            // Total Revenue Box
            pdf.setFillColor(0, 47, 95);
            pdf.roundedRect(20, boxY, boxWidth - 5, boxHeight, 3, 3, 'F');
            pdf.setTextColor(255, 255, 255);
            pdf.setFontSize(9);
            pdf.text('Total Penjualan', 25, boxY + 8);
            pdf.setFontSize(16);
            pdf.setFont('helvetica', 'bold');
            pdf.text(`Rp ${(reportData.totalRevenue || 0).toLocaleString('id-ID')}`, 25, boxY + 18);
            pdf.setFontSize(8);
            pdf.setFont('helvetica', 'normal');
            pdf.text(`Transaksi: ${reportData.totalBookings || 0}`, 25, boxY + 25);

            // Success Rate Box
            pdf.setFillColor(255, 152, 0);
            pdf.roundedRect(25 + boxWidth, boxY, boxWidth - 5, boxHeight, 3, 3, 'F');
            pdf.setFontSize(9);
            pdf.text('Tingkat Keberhasilan', 30 + boxWidth, boxY + 8);
            pdf.setFontSize(16);
            pdf.setFont('helvetica', 'bold');
            pdf.text(`${(reportData.successRate || 0).toFixed(1)}%`, 30 + boxWidth, boxY + 18);
            pdf.setFontSize(8);
            pdf.setFont('helvetica', 'normal');
            pdf.text(`Total: ${(reportData.totalBookings || 0) + (reportData.canceledCount || 0)}`, 30 + boxWidth, boxY + 25);

            // Cancellations Box
            pdf.setFillColor(229, 57, 53);
            pdf.roundedRect(30 + boxWidth * 2, boxY, boxWidth - 5, boxHeight, 3, 3, 'F');
            pdf.setFontSize(9);
            pdf.text('Refund Tiket', 35 + boxWidth * 2, boxY + 8);
            pdf.setFontSize(16);
            pdf.setFont('helvetica', 'bold');
            pdf.text(`${reportData.canceledCount || 0}`, 35 + boxWidth * 2, boxY + 18);
            pdf.setFontSize(8);
            pdf.setFont('helvetica', 'normal');
            pdf.text('Total tiket di-refund', 35 + boxWidth * 2, boxY + 25);

            yPos += boxHeight + 15;

            // Chart Section
            pdf.setTextColor(0, 0, 0);
            pdf.setFontSize(14);
            pdf.setFont('helvetica', 'bold');
            pdf.text('Tren Pendapatan (7 Hari Terakhir)', 20, yPos);
            yPos += 5;

            // Capture chart as image
            const chartElement = document.querySelector('.card h3')?.parentElement;
            if (chartElement) {
                try {
                    const canvas = await html2canvas(chartElement, { scale: 2, backgroundColor: '#ffffff' });
                    const imgData = canvas.toDataURL('image/png');
                    const imgWidth = pageWidth - 40;
                    const imgHeight = (canvas.height * imgWidth) / canvas.width;
                    pdf.addImage(imgData, 'PNG', 20, yPos, imgWidth, imgHeight);
                    yPos += imgHeight + 10;
                } catch (err) {
                    console.error('Chart capture error:', err);
                    yPos += 10;
                }
            }

            // Add new page for bookings table
            pdf.addPage();
            yPos = 20;

            pdf.setFontSize(14);
            pdf.setFont('helvetica', 'bold');
            pdf.text('Detail Pemesanan Tiket', 20, yPos);
            yPos += 10;

            // Table headers
            pdf.setFillColor(248, 249, 250);
            pdf.rect(20, yPos, pageWidth - 40, 10, 'F');
            pdf.setFontSize(9);
            pdf.setFont('helvetica', 'bold');
            pdf.setTextColor(0, 0, 0);
            pdf.text('Kode', 22, yPos + 7);
            pdf.text('Pelanggan', 50, yPos + 7);
            pdf.text('Rute', 90, yPos + 7);
            pdf.text('Tanggal', 130, yPos + 7);
            pdf.text('Harga', 160, yPos + 7);
            pdf.text('Status', 180, yPos + 7);
            yPos += 10;

            // Fetch bookings for table
            const bookingsResponse = await api.get('/admin/bookings');
            const bookings = bookingsResponse.data || [];

            pdf.setFont('helvetica', 'normal');
            pdf.setFontSize(8);

            bookings.slice(0, 25).forEach((booking, index) => {
                if (yPos > pageHeight - 20) {
                    pdf.addPage();
                    yPos = 20;
                }

                const bgColor = index % 2 === 0 ? [255, 255, 255] : [250, 250, 250];
                pdf.setFillColor(...bgColor);
                pdf.rect(20, yPos, pageWidth - 40, 8, 'F');

                pdf.setTextColor(0, 0, 0);
                pdf.text(booking.bookingCode || '-', 22, yPos + 5);
                pdf.text((booking.customer?.username || '-').substring(0, 15), 50, yPos + 5);
                const route = `${booking.schedule?.originStation?.name?.substring(0, 8) || '-'} → ${booking.schedule?.destinationStation?.name?.substring(0, 8) || '-'}`;
                pdf.text(route, 90, yPos + 5);
                pdf.text(new Date(booking.createdAt).toLocaleDateString('id-ID'), 130, yPos + 5);
                pdf.text(`Rp ${(booking.totalPrice || 0).toLocaleString('id-ID')}`, 160, yPos + 5);

                // Status with color
                const statusColors = {
                    'PAID': [46, 125, 50],
                    'PENDING': [230, 81, 0],
                    'CANCELED': [198, 40, 40],
                    'REFUND_PENDING': [217, 119, 6],
                    'REFUNDED': [16, 185, 129]
                };
                const statusColor = statusColors[booking.status] || [117, 117, 117];
                pdf.setTextColor(...statusColor);
                pdf.text(booking.status || '-', 180, yPos + 5);
                pdf.setTextColor(0, 0, 0);

                yPos += 8;
            });

            // Footer on last page
            pdf.setFontSize(8);
            pdf.setTextColor(100, 100, 100);
            pdf.text(`© ${new Date().getFullYear()} TixGo - Laporan digenerate oleh ${user?.username || 'Admin'}`, pageWidth / 2, pageHeight - 10, { align: 'center' });

            // Save PDF
            const fileName = `TixGo_Laporan_Operasional_${new Date().toISOString().split('T')[0]}.pdf`;
            pdf.save(fileName);

            alert('PDF berhasil diunduh!');
        } catch (err) {
            console.error('PDF generation error:', err);
            alert('Gagal membuat PDF. Silakan coba lagi.');
        }
    };

    const renderReports = () => (
        <div className="fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                <h2 style={{ margin: 0 }}>Statistik & Laporan Operasional</h2>
                <button
                    onClick={generatePDF}
                    className="btn btn-primary"
                    style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                    <Download size={18} /> Export PDF
                </button>
            </div>
            <div className="admin-stats-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '30px' }}>
                <div className="card" style={{ background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', gap: '20px' }}>
                    <div style={{ padding: '15px', background: 'rgba(255,255,255,0.2)', borderRadius: '12px' }}><CreditCard size={32} /></div>
                    <div>
                        <h2 style={{ margin: 0, fontSize: '2rem', color: 'white' }}>Rp {(data.reports.totalRevenue || 0).toLocaleString()}</h2>
                        <p style={{ margin: 0, opacity: 0.8 }}>Total Penjualan</p>
                    </div>
                </div>
                <div className="card" style={{ background: 'white', display: 'flex', alignItems: 'center', gap: '20px' }}>
                    <div style={{ padding: '15px', background: '#ffebee', borderRadius: '12px', color: '#c62828' }}><Tag size={32} /></div>
                    <div>
                        <h2 style={{ margin: 0, fontSize: '2rem' }}>{data.reports.canceledCount || 0}</h2>
                        <p style={{ margin: 0, color: '#666' }}>Refund Tiket</p>
                    </div>
                </div>
                <div className="card" style={{ background: 'white', display: 'flex', alignItems: 'center', gap: '20px' }}>
                    <div style={{ padding: '15px', background: '#e3f2fd', borderRadius: '12px', color: '#1565c0' }}><Ticket size={32} /></div>
                    <div>
                        <h2 style={{ margin: 0, fontSize: '2rem' }}>{data.reports.totalBookings || 0}</h2>
                        <p style={{ margin: 0, color: '#666' }}>Tiket Terjual</p>
                    </div>
                </div>
            </div>

            <div className="card">
                <h3>Tren Pendapatan (7 Hari Terakhir)</h3>
                <div style={{ height: '300px', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '10px', marginTop: '30px', padding: '20px' }}>
                    {data.reports.chartData?.map((item, i) => {
                        const maxVal = Math.max(...data.reports.chartData.map(d => d.value), 1);
                        const height = (item.value / maxVal) * 90 + 5; // min 5%
                        return (
                            <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
                                <div style={{
                                    width: '100%',
                                    background: 'var(--primary)',
                                    height: `${height}%`,
                                    borderRadius: '5px 5px 0 0',
                                    opacity: 0.6 + (i * 0.05),
                                    position: 'relative'
                                }}>
                                    <div className="chart-info" style={{ position: 'absolute', top: '-25px', left: '50%', transform: 'translateX(-50%)', fontSize: '0.7rem', color: 'var(--primary)', fontWeight: 700 }}>
                                        {item.value > 0 ? (item.value / 1000).toFixed(0) + 'k' : ''}
                                    </div>
                                </div>
                                <span style={{ fontSize: '0.75rem', color: 'var(--gray)' }}>{item.label}</span>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
    const renderUsers = () => (
        <div className="fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                <h2 style={{ margin: 0 }}>Manajemen Pengguna</h2>
                <button onClick={() => openModal('add')} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Plus size={20} /> Tambah User
                </button>
            </div>
            <div className="card" style={{ padding: 0, border: 'none' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead style={{ background: '#f8f9fa', textAlign: 'left' }}>
                        <tr>
                            <th style={{ padding: '15px' }}>Username</th>
                            <th style={{ padding: '15px' }}>Email</th>
                            <th style={{ padding: '15px' }}>Role</th>
                            <th style={{ padding: '15px' }}>Status</th>
                            <th style={{ padding: '15px' }}>Aksi</th>
                        </tr>
                    </thead>
                    <tbody>
                        {data.users.map(u => (
                            <tr key={u.id} style={{ borderTop: '1px solid #eee' }}>
                                <td style={{ padding: '15px' }}>{u.username}</td>
                                <td style={{ padding: '15px' }}>{u.email}</td>
                                <td style={{ padding: '15px' }}>{u.role}</td>
                                <td style={{ padding: '15px' }}>
                                    <span style={{ padding: '4px 10px', borderRadius: '15px', fontSize: '0.75rem', background: u.enabled ? '#e8f5e9' : '#ffebee', color: u.enabled ? '#2e7d32' : '#c62828' }}>
                                        {u.enabled ? 'Aktif' : 'Nonaktif'}
                                    </span>
                                </td>
                                <td style={{ padding: '15px' }}>
                                    <div style={{ display: 'flex', gap: '10px' }}>
                                        <button className="btn" style={{ padding: '5px' }} onClick={() => openModal('edit', u)}><Edit size={14} /></button>
                                        <button className="btn" style={{ padding: '5px', color: '#c62828' }} onClick={() => u.role !== 'ADMIN' && deleteItem('users', u.id)}><Trash size={14} /></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );

    const renderDashboard = () => (
        <div className="fade-in">
            <header style={{ marginBottom: '40px' }}>
                <h1 style={{ margin: 0, fontSize: '1.8rem' }}>Dasbor Administrasi TixGo</h1>
                <p style={{ color: 'var(--gray)', margin: '5px 0 0' }}>Sistem Manajemen Terpadu PT Kereta Api Indonesia.</p>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', marginBottom: '40px' }}>
                <div className="card" style={{ background: 'linear-gradient(135deg, #00529b 0%, #007bff 100%)', color: 'white', border: 'none' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                            <p style={{ opacity: 0.9, fontSize: '0.9rem', marginBottom: '5px' }}>Total Pendapatan</p>
                            <h2 style={{ color: 'white', margin: '0' }}>Rp {data.reports.totalRevenue?.toLocaleString() || 0}</h2>
                        </div>
                        <div style={{ background: 'rgba(255,255,255,0.2)', padding: '10px', borderRadius: '10px' }}>
                            <CreditCard size={24} color="white" />
                        </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', opacity: 0.9, marginTop: '20px' }}>
                        <div style={{ width: '8px', height: '8px', background: '#4caf50', borderRadius: '50%', boxShadow: '0 0 8px #4caf50', animation: 'pulse 2s infinite' }}></div>
                        Update Realtime
                    </div>
                </div>

                <div className="card" style={{ background: 'white', border: 'none', borderLeft: '4px solid #4caf50' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                            <p style={{ color: '#666', fontSize: '0.9rem', marginBottom: '5px' }}>Tiket Terjual</p>
                            <h2 style={{ color: '#333', margin: '0' }}>{data.reports.totalBookings || 0}</h2>
                        </div>
                        <div style={{ background: '#e8f5e9', padding: '10px', borderRadius: '10px' }}>
                            <Ticket size={24} color="#2e7d32" />
                        </div>
                    </div>
                </div>

                <div className="card" style={{ background: 'white', border: 'none', borderLeft: '4px solid #f44336' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                            <p style={{ color: '#666', fontSize: '0.9rem', marginBottom: '5px' }}>Pembatalan</p>
                            <h2 style={{ color: '#333', margin: '0' }}>{data.reports.canceledCount || 0}</h2>
                        </div>
                        <div style={{ background: '#ffebee', padding: '10px', borderRadius: '10px' }}>
                            <LogOut size={24} color="#c62828" />
                        </div>
                    </div>
                </div>
            </div>

            <div className="card">
                <h3>Statistik Penjualan Mingguan</h3>
                <div style={{ height: '300px', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '10px', marginTop: '30px', padding: '20px', borderBottom: '1px solid #eee' }}>
                    {data.reports.chartData?.map((item, i) => {
                        const maxVal = Math.max(...(data.reports.chartData?.map(d => d.value) || [1]), 1);
                        const height = (item.value / maxVal) * 90 + 5;
                        return (
                            <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
                                <div style={{
                                    width: '100%',
                                    background: 'var(--primary)',
                                    height: `${height}%`,
                                    borderRadius: '5px 5px 0 0',
                                    opacity: 0.7 + (i * 0.05),
                                    position: 'relative'
                                }}>
                                    <div className="chart-info" style={{ position: 'absolute', top: '-25px', left: '50%', transform: 'translateX(-50%)', fontSize: '0.7rem', color: 'var(--primary)', fontWeight: 700 }}>
                                        {item.value > 0 ? (item.value / 1000).toFixed(0) + 'k' : ''}
                                    </div>
                                </div>
                                <span style={{ fontSize: '0.75rem', color: 'var(--gray)' }}>{item.label}</span>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );

    return (
        <div style={{ display: 'flex', minHeight: '100vh', background: '#f0f4f8', position: 'relative' }}>
            {showModal && renderModal()}
            {showDetailModal && selectedBooking && renderDetailModal()}

            {/* Mobile Menu Overlay */}
            <div
                className={`admin-mobile-overlay ${sidebarOpen ? 'active' : ''}`}
                onClick={() => setSidebarOpen(false)}
            />

            {/* Mobile Hamburger Button */}
            <button
                className="admin-mobile-menu-btn"
                onClick={() => setSidebarOpen(true)}
            >
                <MenuIcon />
            </button>

            {/* Sidebar */}
            <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`} style={{
                width: '300px',
                background: 'white',
                boxShadow: '2px 0 15px rgba(0,0,0,0.05)',
                display: 'flex',
                flexDirection: 'column',
                position: 'sticky',
                top: 0,
                height: '100vh',
                zIndex: 1002
            }}>
                <div style={{ padding: '30px', borderBottom: '1px solid #eee' }}>
                    <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <img
                            src="/img/LOGOTIXGOO.png"
                            alt="TixGo Logo"
                            style={{ height: '50px', objectFit: 'contain' }}
                        />
                    </Link>
                </div>

                <div className="hide-scrollbar" style={{ flex: 1, overflowY: 'auto', padding: '20px' }}>
                    <MenuHeader id="dashboard" icon={Home} label="Dashboard Utama" expandedMenus={expandedMenus} toggleMenu={toggleMenu} />
                    <AnimatePresence>
                        {expandedMenus.dashboard && (
                            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} style={{ overflow: 'hidden' }}>
                                <MenuItem id="dashboard" label="Overview" icon={Activity} activeTab={activeTab} setActiveTab={setActiveTab} />
                                <MenuItem id="reports" label="Laporan Penjualan" icon={BarChart2} activeTab={activeTab} setActiveTab={setActiveTab} />
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <div style={{ height: '10px' }} />

                    <MenuHeader id="master" icon={Layout} label="Manajemen Data Master" expandedMenus={expandedMenus} toggleMenu={toggleMenu} />
                    <AnimatePresence>
                        {expandedMenus.master && (
                            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} style={{ overflow: 'hidden' }}>
                                <MenuItem id="trains" label="Data Kereta" icon={Train} activeTab={activeTab} setActiveTab={setActiveTab} />
                                <MenuItem id="stations" label="Data Stasiun" icon={MapPin} activeTab={activeTab} setActiveTab={setActiveTab} />
                                <MenuItem id="schedules" label="Jadwal Perjalanan" icon={Calendar} activeTab={activeTab} setActiveTab={setActiveTab} />
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <div style={{ height: '10px' }} />
                    {/* Tarif & Layanan - Promo removed as per user request */}

                    <MenuHeader id="transactions" icon={FileText} label="Manajemen Transaksi" expandedMenus={expandedMenus} toggleMenu={toggleMenu} />
                    <AnimatePresence>
                        {expandedMenus.transactions && (
                            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} style={{ overflow: 'hidden' }}>
                                <MenuItem id="bookings" label="Pemesanan Tiket" icon={Ticket} activeTab={activeTab} setActiveTab={setActiveTab} />
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <div style={{ height: '10px' }} />

                    <MenuHeader id="users" icon={Users} label="Pengguna & Akses" expandedMenus={expandedMenus} toggleMenu={toggleMenu} />
                    <AnimatePresence>
                        {expandedMenus.users && (
                            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} style={{ overflow: 'hidden' }}>
                                <MenuItem id="users" label="Kelola Pengguna" icon={UserIcon} activeTab={activeTab} setActiveTab={setActiveTab} />
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                <div style={{ padding: '20px', borderTop: '1px solid #eee' }}>
                    <div
                        className="admin-profile-section"
                        onClick={() => setActiveTab('profile')}
                        style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', background: '#f8f9fa', borderRadius: '12px', marginBottom: '15px', cursor: 'pointer' }}
                    >
                        <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', fontWeight: 700 }}>
                            {user?.username?.charAt(0).toUpperCase()}
                        </div>
                        <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{user?.username}</div>
                            <div style={{ fontSize: '0.75rem', color: '#666' }}>Administrator</div>
                        </div>
                        <Settings size={18} color="#666" />
                    </div>
                    <button
                        onClick={handleLogout}
                        className="btn"
                        style={{ width: '100%', background: '#ffebee', color: '#c62828', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                    >
                        <LogOut size={18} /> Logout
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="admin-main-content" style={{ flex: 1, padding: '30px', maxHeight: '100vh', overflowY: 'auto' }}>
                <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
                    {loading ? (
                        <div style={{ padding: '100px', textAlign: 'center', color: 'var(--gray)' }}>
                            <Activity className="spin" style={{ margin: '0 auto 20px', display: 'block' }} />
                            Menyiapkan Data...
                        </div>
                    ) : (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                            {activeTab === 'dashboard' && renderDashboard()}
                            {activeTab === 'trains' && renderTrains()}
                            {activeTab === 'stations' && renderStations()}
                            {activeTab === 'schedules' && renderSchedules()}
                            {activeTab === 'users' && renderUsers()}
                            {/* renderPromos call removed */}
                            {activeTab === 'bookings' && renderBookings()}
                            {activeTab === 'reports' && renderReports()}
                            {activeTab === 'profile' && (
                                <div className="card" style={{ textAlign: 'center', padding: '100px' }}>
                                    <UserIcon size={64} color="var(--primary)" style={{ margin: '0 auto 20px' }} />
                                    <h3>Pengaturan Profil</h3>
                                    <p style={{ color: 'var(--gray)', marginBottom: '30px' }}>Kelola informasi akun administrator Anda.</p>
                                    <button
                                        onClick={() => openModal('add')}
                                        className="btn btn-primary"
                                        style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
                                    >
                                        <Settings size={18} /> Edit Profil
                                    </button>
                                </div>
                            )}
                            {!['dashboard', 'profile', 'trains', 'stations', 'schedules', 'users', 'promos', 'bookings', 'reports'].includes(activeTab) && (
                                <div className="card" style={{ textAlign: 'center', padding: '100px' }}>
                                    <h3>Konfigurasi {activeTab}</h3>
                                    <p style={{ color: 'var(--gray)' }}>Modul ini sedang disiapkan untuk integrasi data penuh.</p>
                                </div>
                            )}
                        </motion.div>
                    )}
                </div>
            </main>
        </div>
    );
};

export default AdminDashboard;
