import React, { useState, useEffect } from 'react';
import axios from 'axios';

const AdminBasvurular = () => {
    const [basvurular, setBasvurular] = useState([]);

    useEffect(() => {
        basvurulariGetir();
    }, []);

    const basvurulariGetir = async () => {
        try {
            const token = localStorage.getItem('adminToken');
            const response = await axios.get('https://localhost:7198/api/basvurular', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            setBasvurular(response.data);
        } catch (error) {
            console.error("Başvurular getirilirken hata oluştu:", error);
            if (error.response && error.response.status === 401) {
                alert("Oturumunuz süresi dolmuş. Lütfen tekrar giriş yapın.");
            }
        }
    };

    const durumGuncelle = async (id, yeniDurum) => {
        try {
            const token = localStorage.getItem('adminToken');
            await axios.put(`https://localhost:7198/api/basvurular/durum-guncelle/${id}`, JSON.stringify(yeniDurum), {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            
            alert(`Başvuru durumu '${yeniDurum}' olarak güncellendi.`);
            basvurulariGetir();
        } catch (error) {
            console.error("Durum güncellenirken hata oluştu:", error);
            alert("Durum güncellenemedi.");
        }
    };

    const excelIndir = async () => {
        try {
            const token = localStorage.getItem('adminToken');
            const response = await axios.get('https://localhost:7198/api/basvurular/excel-export', {
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                responseType: 'blob'
            });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `Basvurular_Raporu_${new Date().toLocaleDateString()}.xlsx`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            console.error("Excel indirilirken hata oluştu:", error);
            alert("Excel dosyası indirilemedi.");
        }
    };

    return (
        <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h2>Yönetici Paneli - Başvuru İnceleme</h2>
                <button 
                    onClick={excelIndir} 
                    style={{ padding: '10px 20px', backgroundColor: '#217346', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}
                >
                    📥 Excel Olarak İndir
                </button>
            </div>
            {basvurular.length === 0 ? (
                <p>Henüz sisteme düşen bir başvuru bulunmuyor.</p>
            ) : (
                <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '20px' }}>
                    <thead>
                        <tr style={{ backgroundColor: '#f2f2f2', textAlign: 'left' }}>
                            <th style={{ padding: '12px', border: '1px solid #ddd' }}>Başvuru ID</th>
                            {/* Sütun başlığını ilan adını gösterecek şekilde güncelledik */}
                            <th style={{ padding: '12px', border: '1px solid #ddd' }}>İlan / Pozisyon</th>
                            <th style={{ padding: '12px', border: '1px solid #ddd' }}>Takip No</th>
                            <th style={{ padding: '12px', border: '1px solid #ddd' }}>Tarih</th>
                            <th style={{ padding: '12px', border: '1px solid #ddd' }}>Durum</th>
                            <th style={{ padding: '12px', border: '1px solid #ddd' }}>İşlem</th>
                        </tr>
                    </thead>
                    <tbody>
                        {basvurular.map((basvuru) => (
                            <tr key={basvuru.id}>
                                <td style={{ padding: '12px', border: '1px solid #ddd' }}>{basvuru.id}</td>
                                
                                {/* Sayısal ID yerine C#'tan gelen 'ilan' nesnesinin başlığını basıyoruz */}
                                <td style={{ padding: '12px', border: '1px solid #ddd', fontWeight: 'bold' }}>
                                    {basvuru.ilan ? basvuru.ilan.baslik : `İlan ID: ${basvuru.ilanId}`}
                                </td>

                                <td style={{ padding: '12px', border: '1px solid #ddd', fontWeight: 'bold' }}>{basvuru.basvuruNumarasi}</td>
                                <td style={{ padding: '12px', border: '1px solid #ddd' }}>{new Date(basvuru.basvuruTarihi).toLocaleDateString()}</td>
                                <td style={{ padding: '12px', border: '1px solid #ddd' }}>
                                    <span style={{ 
                                        padding: '5px 10px', 
                                        borderRadius: '15px', 
                                        backgroundColor: basvuru.durum === 'Onaylandı' ? '#d4edda' : basvuru.durum === 'Reddedildi' ? '#f8d7da' : '#fff3cd',
                                        color: basvuru.durum === 'Onaylandı' ? '#155724' : basvuru.durum === 'Reddedildi' ? '#721c24' : '#856404'
                                    }}>
                                        {basvuru.durum}
                                    </span>
                                </td>
                                <td style={{ padding: '12px', border: '1px solid #ddd' }}>
                                    {basvuru.durum === 'Bekliyor' && (
                                        <div style={{ display: 'flex', gap: '10px' }}>
                                            <button 
                                                onClick={() => durumGuncelle(basvuru.id, 'Onaylandı')}
                                                style={{ padding: '6px 12px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                                            >
                                                Onayla
                                            </button>
                                            <button 
                                                onClick={() => durumGuncelle(basvuru.id, 'Reddedildi')}
                                                style={{ padding: '6px 12px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                                            >
                                                Reddet
                                            </button>
                                        </div>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
};

export default AdminBasvurular;
