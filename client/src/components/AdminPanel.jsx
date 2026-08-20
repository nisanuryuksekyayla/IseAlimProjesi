import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

const AdminPanel = () => {
    const [ilanlar, setIlanlar] = useState([]);
    const [yeniIlan, setYeniIlan] = useState({
        baslik: '',
        departman: '',
        lokasyon: '',
        kabulLimiti: 0,
        aciklama: '',
        htmlIcerik: '',
        baslangicTarihi: '',
        bitisTarihi: ''
    });

    // Sayfa yüklendiğinde ilanları getir
    useEffect(() => {
        ilanlariGetir();
    }, []);

    const ilanlariGetir = async () => {
        try {
            const token = localStorage.getItem('adminToken');
            const response = await axios.get('https://localhost:7198/api/ilanlar', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            setIlanlar(response.data);
        } catch (error) {
            console.error("İlanlar getirilirken hata oluştu:", error);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setYeniIlan({ ...yeniIlan, [name]: value });
    };

    const handleIlanEkle = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('adminToken');
            await axios.post('https://localhost:7198/api/ilanlar', yeniIlan, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            
            alert('İlan başarıyla eklendi!');
            ilanlariGetir(); // Listeyi güncelle
            
            // Formu temizle
            setYeniIlan({
                baslik: '', departman: '', lokasyon: '', kabulLimiti: 0, 
                aciklama: '', htmlIcerik: '', baslangicTarihi: '', bitisTarihi: ''
            });
        } catch (error) {
            console.error("İlan eklenirken hata oluştu:", error);
            alert('İlan eklenirken bir sorun oluştu.');
        }
    };

    return (
        <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
            <h2>Yönetici Paneli - İlan Yönetimi</h2>
            
            <div style={{ display: 'flex', gap: '40px' }}>
                {/* Sol Taraf: Yeni İlan Ekleme Formu */}
                <div style={{ flex: '1', border: '1px solid #ccc', padding: '20px', borderRadius: '8px' }}>
                    <h3>Yeni İlan Ekle</h3>
                    <form onSubmit={handleIlanEkle} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        <input type="text" name="baslik" placeholder="İlan Başlığı" value={yeniIlan.baslik} onChange={handleInputChange} required />
                        <input type="text" name="departman" placeholder="Departman" value={yeniIlan.departman} onChange={handleInputChange} required />
                        <input type="text" name="lokasyon" placeholder="Lokasyon" value={yeniIlan.lokasyon} onChange={handleInputChange} required />
                        <input type="number" name="kabulLimiti" placeholder="Kabul Limiti" value={yeniIlan.kabulLimiti} onChange={handleInputChange} required />
                        <textarea name="aciklama" placeholder="Kısa Açıklama" value={yeniIlan.aciklama} onChange={handleInputChange} required />
                        <div style={{ backgroundColor: 'white', color: 'black', marginBottom: '10px' }}>
                            <label>Detaylı İçerik:</label>
                            <ReactQuill 
                                theme="snow" 
                                value={yeniIlan.htmlIcerik} 
                                onChange={(content) => setYeniIlan({ ...yeniIlan, htmlIcerik: content })} 
                            />
                        </div>
                        
                        <label>Başlangıç Tarihi:</label>
                        <input type="datetime-local" name="baslangicTarihi" value={yeniIlan.baslangicTarihi} onChange={handleInputChange} required />
                        
                        <label>Bitiş Tarihi:</label>
                        <input type="datetime-local" name="bitisTarihi" value={yeniIlan.bitisTarihi} onChange={handleInputChange} required />
                        
                        <button type="submit" style={{ padding: '10px', backgroundColor: '#28a745', color: 'white', border: 'none', cursor: 'pointer' }}>İlanı Yayımla</button>
                    </form>
                </div>

                {/* Sağ Taraf: Mevcut İlanlar Listesi */}
                <div style={{ flex: '1' }}>
                    <h3>Sistemdeki İlanlar</h3>
                    {ilanlar.length === 0 ? (
                        <p>Henüz ilan bulunmuyor.</p>
                    ) : (
                        <ul style={{ listStyleType: 'none', padding: 0 }}>
                            {ilanlar.map((ilan) => (
                                <li key={ilan.id} style={{ border: '1px solid #ddd', padding: '15px', marginBottom: '10px', borderRadius: '5px' }}>
                                    <strong>{ilan.baslik}</strong> - {ilan.departman} ({ilan.lokasyon})
                                    <div style={{ fontSize: '14px', color: '#666', marginTop: '5px' }}>
                                        Bitiş: {new Date(ilan.bitisTarihi).toLocaleDateString()}
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminPanel;
