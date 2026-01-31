import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { User, CreditCard, ChevronRight, Plus, Trash, Info } from 'lucide-react';
import { motion } from 'framer-motion';

const BookingPage = () => {
    const [searchParams] = useSearchParams();
    const scheduleId = searchParams.get('scheduleId');
    const { user } = useAuth();
    const navigate = useNavigate();
    const [schedule, setSchedule] = useState(null);
    const [passengers, setPassengers] = useState([{ name: '', identityNumber: '', age: '', seatNumber: '' }]);
    const [bookedSeats, setBookedSeats] = useState([]);
    const [activePassengerIndex, setActivePassengerIndex] = useState(null);
    const [showSeatModal, setShowSeatModal] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) {
            navigate('/login');
            return;
        }
        api.get(`/admin/schedules/${scheduleId}`)
            .then(res => {
                setSchedule(res.data);
                setLoading(false);
            })
            .catch(err => {
                console.error('Error fetching schedule:', err);
                setLoading(false);
                alert('Gagal memuat detail jadwal. Silakan coba lagi.');
            });

        // Fetch booked seats via public endpoint
        api.get(`/public/bookings/booked-seats/${scheduleId}`)
            .then(res => {
                setBookedSeats(res.data);
            })
            .catch(err => {
                console.warn('Error fetching booked seats:', err);
            });
    }, [scheduleId, user]);

    const handleQuantityChange = (newQuantity) => {
        const qty = parseInt(newQuantity) || 1;
        const currentPassengers = [...passengers];

        if (qty > currentPassengers.length) {
            // Add passengers
            const toAdd = qty - currentPassengers.length;
            const newOnes = Array.from({ length: toAdd }, () => ({
                name: '',
                identityNumber: '',
                age: '',
                seatNumber: ''
            }));
            setPassengers([...currentPassengers, ...newOnes]);
        } else if (qty < currentPassengers.length && qty >= 1) {
            // Remove passengers from the end
            setPassengers(currentPassengers.slice(0, qty));
        }
    };

    const handlePassengerChange = (index, field, value) => {
        const newPassengers = [...passengers];
        newPassengers[index][field] = value;
        setPassengers(newPassengers);
    };

    const handleSelectSeat = (index) => {
        if (!passengers[index].name || !passengers[index].age) {
            return alert('Harap isi Nama dan Usia sebelum memilih kursi.');
        }
        setActivePassengerIndex(index);
        setShowSeatModal(true);
    };

    const confirmSeat = (seat) => {
        const newPassengers = [...passengers];
        newPassengers[activePassengerIndex].seatNumber = seat;
        setPassengers(newPassengers);
        setShowSeatModal(false);
    };

    const handleSubmit = async () => {
        if (passengers.some(p => !p.name || !p.identityNumber || !p.age || !p.seatNumber)) {
            return alert('Harap lengkapi semua data penumpang dan pilih kursi.');
        }

        try {
            const res = await api.post('/bookings', {
                scheduleId,
                passengers
            });
            navigate(`/payment?bookingCode=${res.data.bookingCode}`);
        } catch (err) {
            alert(err.response?.data?.message || err.response?.data || 'Gagal melakukan pemesanan.');
        }
    };

    if (loading) return <div className="container" style={{ padding: '100px 0', textAlign: 'center' }}>Memuat detail jadwal...</div>;

    if (!schedule) return (
        <div className="container" style={{ padding: '100px 0', textAlign: 'center' }}>
            <h2>Ups! Jadwal tidak ditemukan</h2>
            <p>Silakan kembali ke halaman pencarian dan pilih jadwal lain.</p>
            <button onClick={() => navigate('/')} className="btn btn-primary" style={{ marginTop: '20px' }}>Kembali ke Beranda</button>
        </div>
    );
    return (
        <div className="container" style={{ padding: '40px 0', display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '30px' }}>
            <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                    <h2 style={{ margin: 0 }}>Data Penumpang</h2>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px', background: 'white', padding: '10px 20px', borderRadius: '12px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
                        <label style={{ fontWeight: '600', color: 'var(--gray)' }}>Jumlah Tiket:</label>
                        <input
                            type="number"
                            min="1"
                            max="10"
                            value={passengers.length}
                            onChange={(e) => handleQuantityChange(e.target.value)}
                            className="btn"
                            style={{ width: '70px', textAlign: 'center', background: '#f8f9fa', border: '1px solid #ddd', padding: '5px' }}
                        />
                    </div>
                </div>
                {passengers.map((p, index) => (
                    <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="card"
                        style={{ marginBottom: '20px' }}
                    >
                        <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: 0 }}>
                            <User size={20} /> Penumpang {index + 1}
                        </h3>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem' }}>Nama Lengkap</label>
                                <input
                                    type="text"
                                    className="btn"
                                    style={{ width: '100%', background: '#f8f9fa', border: '1px solid #ddd' }}
                                    value={p.name}
                                    onChange={(e) => handlePassengerChange(index, 'name', e.target.value)}
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem' }}>Nomor Identitas (KTP/NIK)</label>
                                <input
                                    type="text"
                                    className="btn"
                                    style={{ width: '100%', background: '#f8f9fa', border: '1px solid #ddd' }}
                                    value={p.identityNumber}
                                    onChange={(e) => handlePassengerChange(index, 'identityNumber', e.target.value)}
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem' }}>Usia</label>
                                <input
                                    type="number"
                                    className="btn"
                                    style={{ width: '100%', background: '#f8f9fa', border: '1px solid #ddd' }}
                                    value={p.age}
                                    onChange={(e) => handlePassengerChange(index, 'age', e.target.value)}
                                />
                            </div>
                        </div>
                        <div style={{ marginTop: '15px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <span style={{ fontSize: '0.9rem', color: 'var(--gray)' }}>Kursi:</span>
                                <span style={{ fontWeight: '700', color: p.seatNumber ? 'var(--primary)' : '#c62828' }}>
                                    {p.seatNumber || 'Belum dipilih'}
                                </span>
                            </div>
                            <button
                                onClick={() => handleSelectSeat(index)}
                                className="btn"
                                style={{
                                    background: (p.name && p.age) ? 'var(--primary)' : '#eee',
                                    color: (p.name && p.age) ? 'white' : '#999',
                                    padding: '8px 20px',
                                    fontSize: '0.9rem'
                                }}
                            >
                                Pilih Kursi
                            </button>
                        </div>
                    </motion.div>
                ))}
                <div style={{ marginTop: '20px', padding: '15px', background: '#eef6ff', borderRadius: '12px', color: 'var(--primary)', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Info size={18} />
                    <span>Silakan isi Nama dan Usia terlebih dahulu sebelum dapat memilih nomor kursi.</span>
                </div>
            </div>

            <aside>
                <div className="card" style={{ position: 'sticky', top: '100px' }}>
                    <h3 style={{ marginBottom: '20px' }}>Ringkasan Perjalanan</h3>
                    <div style={{ marginBottom: '15px' }}>
                        <p style={{ fontWeight: '700', fontSize: '1.2rem' }}>{schedule.train.name}</p>
                        <p style={{ color: 'var(--gray)', fontSize: '0.9rem' }}>{schedule.train.serviceClass}</p>
                    </div>
                    <div style={{ display: 'flex', gap: '15px', alignItems: 'center', marginBottom: '15px' }}>
                        <div>
                            <p style={{ fontWeight: '700' }}>{schedule.originStation.name}</p>
                            <p style={{ fontSize: '0.8rem' }}>{new Date(schedule.departureTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                        </div>
                        <ChevronRight size={16} color="var(--gray)" />
                        <div>
                            <p style={{ fontWeight: '700' }}>{schedule.destinationStation.name}</p>
                            <p style={{ fontSize: '0.8rem' }}>{new Date(schedule.arrivalTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                        </div>
                    </div>

                    {/* Promo Code Section */}
                    {/* Promo Code Section Removed */}

                    <div style={{ borderTop: '1px solid #eee', paddingTop: '15px', marginTop: '15px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                            <span>Harga Tiket</span>
                            <span style={{ fontWeight: '600' }}>Rp {schedule.price.toLocaleString()}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
                            <span>Jumlah</span>
                            <span style={{ fontWeight: '600' }}>x {passengers.length}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.2rem', fontWeight: '800', borderTop: '2px dashed #eee', paddingTop: '15px', color: 'var(--secondary)' }}>
                            <span>Total</span>
                            <span>Rp {(schedule.price * passengers.length).toLocaleString()}</span>
                        </div>
                    </div>
                </div>
                <button onClick={handleSubmit} className="btn btn-secondary" style={{ width: '100%', marginTop: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
                    Lanjut ke Pembayaran <CreditCard size={20} />
                </button>
            </aside>

            {showSeatModal && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'rgba(0,0,0,0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000,
                    padding: '20px'
                }}>
                    <motion.div
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="card"
                        style={{ maxWidth: '500px', width: '100%', maxHeight: '90vh', overflowY: 'auto' }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h3 style={{ margin: 0 }}>Pilih Kursi - Penumpang {activePassengerIndex + 1}</h3>
                            <button onClick={() => setShowSeatModal(false)} className="btn" style={{ padding: '5px' }}>&times;</button>
                        </div>

                        <p style={{ color: 'var(--gray)', fontSize: '0.9rem', marginBottom: '20px' }}>
                            Pilih kursi yang tersedia untuk {passengers[activePassengerIndex].name}.
                        </p>

                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(4, 1fr)',
                            gap: '10px',
                            background: '#f8f9fa',
                            padding: '20px',
                            borderRadius: '12px'
                        }}>
                            {Array.from({ length: 40 }, (_, i) => {
                                const row = String.fromCharCode(65 + Math.floor(i / 10));
                                const num = (i % 10) + 1;
                                const seat = `${row}${num}`;
                                const isBooked = bookedSeats.includes(seat);
                                const isSelectedByOthers = passengers.some((p, idx) => idx !== activePassengerIndex && p.seatNumber === seat);
                                const isSelectedByMe = passengers[activePassengerIndex].seatNumber === seat;

                                return (
                                    <button
                                        key={seat}
                                        disabled={isBooked || isSelectedByOthers}
                                        onClick={() => confirmSeat(seat)}
                                        style={{
                                            padding: '10px 0',
                                            borderRadius: '8px',
                                            border: 'none',
                                            fontWeight: '700',
                                            fontSize: '0.8rem',
                                            cursor: (isBooked || isSelectedByOthers) ? 'not-allowed' : 'pointer',
                                            background: isSelectedByMe
                                                ? 'var(--secondary)'
                                                : (isBooked || isSelectedByOthers)
                                                    ? '#ddd'
                                                    : 'white',
                                            color: isSelectedByMe ? 'white' : (isBooked || isSelectedByOthers) ? '#999' : 'var(--dark)',
                                            boxShadow: '0 2px 5px rgba(0,0,0,0.05)',
                                            transition: 'all 0.2s'
                                        }}
                                    >
                                        {seat}
                                    </button>
                                );
                            })}
                        </div>

                        <div style={{ marginTop: '20px', display: 'flex', gap: '15px', fontSize: '0.8rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                                <div style={{ width: '15px', height: '15px', background: 'white', borderRadius: '3px', border: '1px solid #ddd' }}></div>
                                <span>Tersedia</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                                <div style={{ width: '15px', height: '15px', background: '#ddd', borderRadius: '3px' }}></div>
                                <span>Terisi</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                                <div style={{ width: '15px', height: '15px', background: 'var(--secondary)', borderRadius: '3px' }}></div>
                                <span>Pilihan Anda</span>
                            </div>
                        </div>

                        <button
                            onClick={() => setShowSeatModal(false)}
                            className="btn btn-primary"
                            style={{ width: '100%', marginTop: '25px' }}
                        >
                            Tutup
                        </button>
                    </motion.div>
                </div>
            )}
        </div>
    );
};

export default BookingPage;
