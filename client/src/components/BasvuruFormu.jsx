import React, { useState } from 'react';

const BasvuruFormu = ({ ilan, kapatModal }) => {
  const [adSoyad, setAdSoyad] = useState('');
  const [eposta, setEposta] = useState('');
  const [telefon, setTelefon] = useState('');
  const [dosya, setDosya] = useState(null);
  const [yukleniyor, setYukleniyor] = useState(false);
  const [mesaj, setMesaj] = useState({ tip: '', metin: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();

    setYukleniyor(true);
    setMesaj({ tip: '', metin: '' });

    try {
      // 1. AŞAMA: CV Dosyasını Yükle
      const formData = new FormData();
      formData.append('dosya', dosya);

      const dosyaResponse = await fetch('https://localhost:7198/api/Dosya/cv-yukle', {
        method: 'POST',
        body: formData,
      });

      if (!dosyaResponse.ok) {
        throw new Error('Dosya yüklenirken bir hata oluştu.');
      }

      const dosyaData = await dosyaResponse.json();
      const yuklenenDosyaYolu = dosyaData.dosyaAdi; 

      // 2. AŞAMA: Başvuruyu Veritabanına Kaydet
      const basvuruVerisi = {
        ilanId: ilan.id,
        adSoyad: adSoyad,
        eposta: eposta,
        telefon: telefon,
        cvYolu: yuklenenDosyaYolu
      };

      const basvuruResponse = await fetch('https://localhost:7198/api/Basvurular', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(basvuruVerisi),
      });

      if (!basvuruResponse.ok) {
        const errorText = await basvuruResponse.text();
        throw new Error(errorText || 'Başvuru kaydedilirken bir hata oluştu.');
      }

      setMesaj({ tip: 'basari', metin: 'Başvurunuz başarıyla alındı! İK ekibimiz sizinle iletişime geçecektir.' });
      
      setTimeout(() => {
        kapatModal();
      }, 3000);

    } catch (error) {
      setMesaj({ tip: 'hata', metin: error.message });
    } finally {
      setYukleniyor(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden relative">
        <div className="p-6">
          <button 
            onClick={kapatModal}
            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 font-bold text-xl"
          >
            Ã—
          </button>
          <h2 className="text-2xl font-bold text-gray-800 mb-1">Başvuru Formu</h2>
          <p className="text-indigo-600 font-medium mb-6">{ilan.baslik}</p>

          {mesaj.metin && (
            <div className={`p-3 mb-4 rounded-lg text-sm ${mesaj.tip === 'hata' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
              {mesaj.metin}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Ad Soyad</label>
              <input 
                type="text"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                value={adSoyad} onChange={(e) => setAdSoyad(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">E-Posta</label>
              <input 
                type="email"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                value={eposta} onChange={(e) => setEposta(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Telefon</label>
              <input 
                type="tel"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                value={telefon} onChange={(e) => setTelefon(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">CV Yükle (PDF, Word)</label>
              <input 
                type="file" accept=".pdf,.doc,.docx"
                className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                onChange={(e) => setDosya(e.target.files[0])}
              />
            </div>
            
            <div className="pt-4">
              <button 
                type="submit" 
                disabled={yukleniyor}
                className={`w-full text-white font-bold py-3 px-4 rounded-lg transition-colors duration-300 ${yukleniyor ? 'bg-indigo-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700'}`}
              >
                {yukleniyor ? 'Başvuru Gönderiliyor...' : 'Başvuruyu Tamamla'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default BasvuruFormu;
