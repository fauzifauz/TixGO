import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, Calendar } from 'lucide-react';
import api from '../services/api';

const TicketSearchForm = ({ className, style }) => {
    const [stations, setStations] = useState([]);
    const [search, setSearch] = useState({
        origin: '',
        destination: '',
        date: new Date().toISOString().split('T')[0]
    });
    const [errors, setErrors] = useState({
        origin: false,
        destination: false
    });
    const navigate = useNavigate();
    const [loadingStations, setLoadingStations] = useState(true);

    useEffect(() => {
        const fetchStations = async () => {
            try {
                const res = await api.get('/public/stations');
                console.log('Stations loaded:', res.data);
                if (Array.isArray(res.data)) {
                    setStations(res.data);
                } else {
                    console.error('Invalid stations data format:', res.data);
                    alert('Gagal memuat data stasiun: Format data tidak valid');
                }
            } catch (err) {
                console.error('Error loading stations:', err);
                // Optionally alert the user or show a simpler message
                // alert('Gagal memuat daftar stasiun. Pastikan server backend berjalan.');
            } finally {
                setLoadingStations(false);
            }
        };
        fetchStations();
    }, []);

    const handleSearch = () => {
        const newErrors = {
            origin: !search.origin,
            destination: !search.destination
        };
        setErrors(newErrors);

        if (newErrors.origin || newErrors.destination) {
            return;
        }

        navigate(`/search?originId=${search.origin}&destinationId=${search.destination}&date=${search.date}`);
    };

    return (
        <div className={`search-box card search-form-grid ${className || ''}`} style={{
            maxWidth: '900px',
            margin: '0 auto',
            textAlign: 'left',
            padding: '30px',
            boxShadow: '0 20px 50px rgba(0,0,0,0.2)',
            ...style
        }}>
            <div>
                <label style={{ display: 'block', marginBottom: '8px', color: 'var(--gray)', fontSize: '0.9rem', fontWeight: 600 }}>Stasiun Asal</label>
                <div style={{ position: 'relative' }}>
                    <MapPin size={20} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--primary)' }} />
                    <select
                        className="btn"
                        style={{
                            width: '100%',
                            paddingLeft: '40px',
                            background: '#f8f9fa',
                            border: errors.origin ? '2px solid #c62828' : '1px solid #ddd'
                        }}
                        value={search.origin}
                        onChange={(e) => {
                            setSearch({ ...search, origin: e.target.value });
                            setErrors({ ...errors, origin: false });
                        }}
                        disabled={loadingStations}
                    >
                        <option value="">{loadingStations ? 'Memuat Stasiun...' : 'Pilih Asal'}</option>
                        {stations.map(s => <option key={s.id} value={s.id}>{s.name} ({s.code})</option>)}
                    </select>
                </div>
                {errors.origin && (
                    <p style={{ color: '#c62828', fontSize: '0.8rem', marginTop: '5px', marginBottom: 0 }}>
                        ⚠️ Pilih stasiun asal terlebih dahulu
                    </p>
                )}
            </div>
            <div>
                <label style={{ display: 'block', marginBottom: '8px', color: 'var(--gray)', fontSize: '0.9rem', fontWeight: 600 }}>Stasiun Tujuan</label>
                <div style={{ position: 'relative' }}>
                    <MapPin size={20} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--secondary)' }} />
                    <select
                        className="btn"
                        style={{
                            width: '100%',
                            paddingLeft: '40px',
                            background: '#f8f9fa',
                            border: errors.destination ? '2px solid #c62828' : '1px solid #ddd'
                        }}
                        value={search.destination}
                        onChange={(e) => {
                            setSearch({ ...search, destination: e.target.value });
                            setErrors({ ...errors, destination: false });
                        }}
                        disabled={loadingStations}
                    >
                        <option value="">{loadingStations ? 'Memuat Stasiun...' : 'Pilih Tujuan'}</option>
                        {stations.map(s => <option key={s.id} value={s.id}>{s.name} ({s.code})</option>)}
                    </select>
                </div>
                {errors.destination && (
                    <p style={{ color: '#c62828', fontSize: '0.8rem', marginTop: '5px', marginBottom: 0 }}>
                        ⚠️ Pilih stasiun tujuan terlebih dahulu
                    </p>
                )}
            </div>
            <div>
                <label style={{ display: 'block', marginBottom: '8px', color: 'var(--gray)', fontSize: '0.9rem', fontWeight: 600 }}>Tanggal Pergi</label>
                <div style={{ position: 'relative' }}>
                    <Calendar size={20} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--primary)' }} />
                    <input
                        type="date"
                        className="btn"
                        style={{ width: '100%', paddingLeft: '40px', background: '#f8f9fa', border: '1px solid #ddd' }}
                        value={search.date}
                        onChange={(e) => setSearch({ ...search, date: e.target.value })}
                    />
                </div>
            </div>
            <button onClick={handleSearch} className="btn btn-primary" style={{ height: '48px', padding: '0 30px', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700 }}>
                <Search size={20} /> CARI TIKET
            </button>
        </div>
    );
};

export default TicketSearchForm;
