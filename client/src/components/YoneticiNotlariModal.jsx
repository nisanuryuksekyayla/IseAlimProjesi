import React, { useState, useEffect } from 'react';
import api from '../api';

const YoneticiNotlariModal = ({ isOpen, onClose, adayId, adayAdSoyad }) => {
  const [notlar, setNotlar] = useState([]);
  const [duzenlenenNotId, setDuzenlenenNotId] = useState(null);
  const [duzenlenenMetin, setDuzenlenenMetin] = useState('');
  const [yeniNot, setYeniNot] = useState('');
  const [yukleniyor, setYukleniyor] = useState(false);

  useEffect(() => {
    if (isOpen && adayId) {
      notlariGetir();
    }
  }, [isOpen, adayId]);

  const notlariGetir = async () => {
    try {
      setYukleniyor(true);
      const res = await api.get(`/YoneticiNotlari/basvuru/${adayId}`);
      setNotlar(res.data);
    } catch (err) {
      console.error('Notlar getirilemedi', err);
    } finally {
      setYukleniyor(false);
    }
  };

  const handleGuncelle = async (id) => {
    try {
      const adminAdSoyad = localStorage.getItem('adminAdSoyad') || 'Yönetici';
      await api.put(`/YoneticiNotlari/${id}`, {
        basvuruId: adayId,
        adminId: 1,
        adminAdSoyad: adminAdSoyad,
        notMetni: duzenlenenMetin
      });
      setDuzenlenenNotId(null);
      setDuzenlenenMetin('');
      notlariGetir();
    } catch (error) {
      console.error('Not güncellenirken hata:', error);
    }
  };

  const handleSil = async (id) => {
    if (!window.confirm('Bu notu silmek istediğinize emin misiniz?')) return;
    try {
      await api.delete(`/YoneticiNotlari/${id}`);
      notlariGetir();
    } catch (error) {
      console.error('Not silinirken hata:', error);
    }
  };

  const notEkle = async () => {
    if (!yeniNot.trim()) return;
    
    try {
      const adminId = localStorage.getItem('adminId') || 1;
      const adminAdSoyad = localStorage.getItem('adminAdSoyad') || 'Yönetici';
      
      await api.post('/YoneticiNotlari', {
        basvuruId: adayId,
        adminId: parseInt(adminId),
        adminAdSoyad: adminAdSoyad,
        notMetni: yeniNot
      });
      
      setYeniNot('');
      notlariGetir(); // Listeyi yenile
    } catch (err) {
      console.error('Not eklenemedi', err);
      alert('Not eklenirken bir hata oluştu.');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="bg-gray-50 border-b border-gray-200 px-6 py-4 flex justify-between items-center">
          <h2 className="text-xl font-bold text-gray-800">
            {adayAdSoyad} - Yönetici Notları
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-red-500 transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Notes List */}
        <div className="p-6 flex-1 overflow-y-auto bg-gray-50">
          {yukleniyor ? (
            <div className="text-center text-gray-500 my-4">Notlar yükleniyor...</div>
          ) : notlar.length === 0 ? (
            <div className="text-center text-gray-500 my-4 italic">Bu aday için henüz not eklenmemiş.</div>
          ) : (
            <div className="space-y-4">
              {notlar.map((not) => (
                <div key={not.id} className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 relative">
                  <div className="flex justify-between items-start mb-2">
                    <span className="font-semibold text-indigo-700 text-sm flex items-center gap-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                      {not.adminAdSoyad}
                    </span>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-gray-400 font-medium">
                        {new Date(not.olusturmaTarihi).toLocaleDateString('tr-TR', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      <button onClick={() => { setDuzenlenenNotId(not.id); setDuzenlenenMetin(not.notMetni); }} className="text-xs text-blue-500 hover:underline">Düzenle</button>
                      <button onClick={() => handleSil(not.id)} className="text-xs text-red-500 hover:underline">Sil</button>
                    </div>
                  </div>
                  {duzenlenenNotId === not.id ? (
                    <div className="mt-2">
                      <textarea 
                        value={duzenlenenMetin} 
                        onChange={(e) => setDuzenlenenMetin(e.target.value)}
                        className="w-full text-sm border-gray-200 rounded-lg p-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white text-gray-900"
                        rows="3"
                      />
                      <div className="flex justify-end gap-2 mt-2">
                        <button onClick={() => setDuzenlenenNotId(null)} className="text-xs px-3 py-1 text-gray-500 hover:bg-gray-100 rounded">İptal</button>
                        <button onClick={() => handleGuncelle(not.id)} className="text-xs px-3 py-1 bg-indigo-600 text-white rounded hover:bg-indigo-700">Kaydet</button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-gray-700 text-sm whitespace-pre-wrap">{not.notMetni}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Add Note Input */}
        <div className="bg-white border-t border-gray-200 p-4">
          <textarea
            className="w-full border border-gray-300 rounded-lg p-3 text-sm bg-white text-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none transition-shadow"
            rows="3"
            placeholder="Aday hakkında yeni bir not ekleyin..."
            value={yeniNot}
            onChange={(e) => setYeniNot(e.target.value)}
          ></textarea>
          <div className="mt-3 flex justify-end">
            <button
              onClick={notEkle}
              disabled={!yeniNot.trim()}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-6 rounded-lg text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
              Not Ekle
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default YoneticiNotlariModal;
