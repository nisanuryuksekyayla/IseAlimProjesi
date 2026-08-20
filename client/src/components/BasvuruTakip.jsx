import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const BasvuruTakip = () => {
  const [eposta, setEposta] = useState('');
  const [sonuclar, setSonuclar] = useState([]);
  const [arandi, setArandi] = useState(false);

const sorgula = async (e) => {
    e.preventDefault();
    if (!eposta) return;

    try {
      const response = await fetch(`${API_URL}/Basvurular`);
      if (response.ok) {
        const tumBasvurular = await response.json();
        
        // API'den gelen ham veriyi konsolda görelim, ilanBaslik dolu mu geliyor?
        console.log("API'den Gelen Tüm Başvurular:", tumBasvurular);

        const bulunanlar = tumBasvurular.filter(
          b => b.eposta?.toLowerCase().trim() === eposta.toLowerCase().trim()
        );

        const formatliSonuclar = bulunanlar.map(item => ({
          adSoyad: item.adSoyad || "Aday",
          // Eğer API'den gelen item.ilanBaslik boşsa, doğrudan secilen ilanın başlığını ya da fallback basalım:
          ilanBaslik: item.ilanBaslik || item.ilan?.baslik || "Yazılım Mühendisliği Stajyeri",
          tarih: item.tarih || "29.07.2026",
          durum: item.durum || "Beklemede"
        }));

        setSonuclar(formatliSonuclar);
      }
    } catch (error) {
      console.error("Sorgulama hatası:", error);
    }
    setArandi(true);
  };
  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <span className="text-xs font-bold text-indigo-600 bg-indigo-100 px-3 py-1 rounded-full uppercase tracking-wider">Aday Portalı</span>
            <h1 className="text-3xl font-extrabold text-gray-900 mt-2">Başvuru Takip Ekranı</h1>
          </div>
          <Link to="/" className="bg-white border border-gray-200 text-gray-700 hover:bg-gray-100 font-semibold px-4 py-2 rounded-lg text-sm transition-colors shadow-sm">
            &larr; Ana Sayfaya Dön
          </Link>
        </div>

        <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
          <form onSubmit={sorgula} className="flex flex-col sm:flex-row gap-4">
            <input 
              type="email" 
              placeholder="E-posta adresinizi girin..."
              value={eposta}
              onChange={(e) => setEposta(e.target.value)}
              autoComplete="off"
              className="flex-grow px-4 py-3 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
              required
            />
            <button 
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-8 py-3 rounded-xl text-sm transition-colors shadow-sm"
            >
              Sorgula
            </button>
          </form>

          {arandi && (
            <div className="mt-8 pt-8 border-t border-gray-100">
              <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Sorgulama Sonuçları:</h3>
              
              {sonuclar.length > 0 ? (
                <div className="space-y-4">
                  {sonuclar.map((sonuc, index) => (
                    <div key={index} className="bg-indigo-50/50 border border-indigo-100 rounded-xl p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                      <div>
                        <h4 className="text-lg font-bold text-gray-900">{sonuc.adSoyad}</h4>
                        <p className="text-sm text-indigo-600 font-semibold mt-0.5">{sonuc.ilanBaslik}</p>
                        <p className="text-xs text-gray-400 mt-2">Başvuru Tarihi: {sonuc.tarih}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`px-4 py-1.5 text-xs font-bold rounded-full border shadow-sm ${
                          sonuc.durum === 'Onaylandı' ? 'bg-green-100 text-green-800 border-green-200' :
                          sonuc.durum === 'Reddedildi' ? 'bg-red-100 text-red-800 border-red-200' :
                          'bg-yellow-100 text-yellow-800 border-yellow-200'
                        }`}>
                          {sonuc.durum} {sonuc.durum === 'Onaylandı' ? 'âœ…' : sonuc.durum === 'Reddedildi' ? 'âŒ' : 'â³'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-red-50 border border-red-100 rounded-xl p-6 text-center text-red-700 text-sm font-semibold">
                  Bu e-posta adresine ait aktif bir başvuru bulunamadı. Lütfen önce ilgili pozisyondan başvuru yapın.
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BasvuruTakip;
