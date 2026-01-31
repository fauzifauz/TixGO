import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Train, Clock, ArrowRight, Info } from 'lucide-react';
import { motion } from 'framer-motion';

const SearchResults = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const [schedules, setSchedules] = useState([]);
    const [loading, setLoading] = useState(true);

    const originId = searchParams.get('originId');
    const destinationId = searchParams.get('destinationId');
    const date = searchParams.get('date');

    useEffect(() => {
        api.get(`/public/schedules/search?originId=${originId}&destinationId=${destinationId}&date=${date}`)
            .then(res => {
                setSchedules(res.data);
                setLoading(false);
            })
            .catch(() => setLoading(false));
    }, [originId, destinationId, date]);

    const handleSelect = (scheduleId) => {
        navigate(`/booking?scheduleId=${scheduleId}`);
    };

    return (
        <div className="container" style={{ padding: '40px 0' }}>
            <div style={{ marginBottom: '30px' }}>
                <h2>Hasil Pencarian</h2>
                <p style={{ color: 'var(--gray)' }}>Menampilkan jadwal kereta tersedia.</p>
            </div>

            {loading ? <p>Mencari jadwal...</p> : (
                <div style={{ display: 'grid', gap: '20px' }}>
                    {schedules.length === 0 ? (
                        <div className="card" style={{ textAlign: 'center', padding: '60px' }}>
                            <Train size={48} style={{ color: '#ddd', marginBottom: '20px' }} />
                            <p>Tidak ada kereta yang tersedia untuk rute dan tanggal ini.</p>
                        </div>
                    ) : (
                        schedules.map(schedule => (
                            <motion.div
                                key={schedule.id}
                                whileHover={{ scale: 1.01 }}
                                className="card"
                                style={{ display: 'grid', gridTemplateColumns: '1fr 2fr 1fr 1fr', alignItems: 'center', gap: '30px' }}
                            >
                                <div>
                                    <h4 style={{ color: 'var(--primary)' }}>{schedule.train.name}</h4>
                                    <p style={{ fontSize: '0.8rem', color: 'var(--gray)' }}>{schedule.train.serviceClass}</p>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                                    <div>
                                        <p style={{ fontWeight: '700', fontSize: '1.2rem' }}>{new Date(schedule.departureTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                                        <p style={{ fontSize: '0.8rem' }}>{schedule.originStation.code}</p>
                                    </div>
                                    <div style={{ flex: 1, textAlign: 'center', position: 'relative' }}>
                                        <div style={{ height: '1px', background: '#ddd', position: 'absolute', width: '100%', top: '50%' }}></div>
                                        <Train size={16} color="var(--gray)" style={{ position: 'relative', background: 'white', padding: '0 5px' }} />
                                    </div>
                                    <div>
                                        <p style={{ fontWeight: '700', fontSize: '1.2rem' }}>{new Date(schedule.arrivalTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                                        <p style={{ fontSize: '0.8rem' }}>{schedule.destinationStation.code}</p>
                                    </div>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <p style={{ color: 'var(--secondary)', fontWeight: '700', fontSize: '1.2rem' }}>Rp {schedule.price.toLocaleString()}</p>
                                    <p style={{ fontSize: '0.8rem', color: 'var(--gray)' }}>per orang</p>
                                </div>
                                <button onClick={() => handleSelect(schedule.id)} className="btn btn-primary">Pilih</button>
                            </motion.div>
                        ))
                    )}
                </div>
            )}
        </div>
    );
};

export default SearchResults;
