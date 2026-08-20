import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import CvBuilder from './CvBuilder';
import AiMulakatModal from './AiMulakatModal';
import AiRaporModal from './AiRaporModal';

const AdayProfil = () => {
  const navigate = useNavigate();
  const [cvler, setCvler] = useState([]);
  const [basvurular, setBasvurular] = useState([]);
  const [secilenDosya, setSecilenDosya] = useState(null);
  const [mesaj, setMesaj] = useState('');
  const [hata, setHata] = useState('');
  const [isCvBuilderOpen, setIsCvBuilderOpen] = useState(false);
  const [secilenMulakat, setSecilenMulakat] = useState(null);
  const [raporBasvuru, setRaporBasvuru] = useState(null);

  const [profilBilgileri, setProfilBilgileri] = useState({
    adSoyad: '',
    email: '',
    telefon: '',
    universite: '',
    bolum: ''
  });
  const [profilDuzenleModu, setProfilDuzenleModu] = useState(false);
  const [profilHata, setProfilHata] = useState('');
  const [profilMesaj, setProfilMesaj] = useState('');

  const adayEmail = localStorage.getItem('adayEmail');

  const verileriGetir = async () => {
    try {
      const cvResponse = await api.get('/AdayCv/listem');
      setCvler(cvResponse.data);
    } catch (err) {
      setHata('CV listesi alınamadı.');
    }

    if (adayEmail) {
      try {
        const basvuruResponse = await api.get(`/Basvurular/durum-sorgula/${adayEmail}`);
        setBasvurular(basvuruResponse.data);
      } catch (err) {
        setBasvurular([]);
      }
    }

    const token = localStorage.getItem('adayToken');
    if (token) {
      try {
        const profilResponse = await api.get('/AdayAuth/profil', {
          headers: { Authorization: 'Bearer ' + token }
        });
        setProfilBilgileri({
          adSoyad: profilResponse.data.adSoyad || '',
          email: profilResponse.data.email || '',
          telefon: profilResponse.data.telefon || '',
          universite: profilResponse.data.universite || '',
          bolum: profilResponse.data.bolum || ''
        });
      } catch (err) {
        console.error("Profil bilgileri alınamadı");
      }
    }
  };

  useEffect(() => {
    verileriGetir();
  }, [adayEmail]);

  const raporGoster = (basvuru) => {
    const cleanJson = (str) => {
        if (!str) return [];
        let raw = str.trim();
        if (raw.startsWith("```json")) raw = raw.substring(7);
        else if (raw.startsWith("```")) raw = raw.substring(3);
        if (raw.endsWith("```")) raw = raw.substring(0, raw.length - 3);
        try {
            return JSON.parse(raw.trim());
        } catch {
            return [];
        }
    };
    
    setRaporBasvuru({
        puan: basvuru.aiPuan,
        degerlendirme: basvuru.aiDegerlendirme,
        sorular: cleanJson(basvuru.aiSorular),
        adayCevaplari: cleanJson(basvuru.aiAdayCevaplari)
    });
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!secilenDosya) {
      setHata('Lütfen bir dosya seçin.');
      return;
    }

    const formData = new FormData();
    formData.append('dosya', secilenDosya);

    try {
      setHata('');
      setMesaj('CV yükleniyor...');
      
      const token = localStorage.getItem('adayToken') || localStorage.getItem('adminToken');
      
      const response = await fetch('https://localhost:7198/api/AdayCv/yukle', {
        method: 'POST',
        headers: {
          'Authorization': 'Bearer ' + token
        },
        body: formData
      });

      if (response.ok) {
        setMesaj('CV başarıyla yüklendi!');
        setSecilenDosya(null);
        const fileInput = document.getElementById('cvFileInput');
        if (fileInput) fileInput.value = '';
        verileriGetir();
      } else {
        const errData = await response.json().catch(() => ({}));
        const errorMsg = errData.message || errData.title || 'CV yüklenirken bir hata oluştu.';
        setHata(errorMsg);
        setMesaj('');
      }
    } catch (err) {
      setHata('Bağlantı hatası: CV yüklenemedi.');
      setMesaj('');
    }
  };

  const handleProfilGuncelle = async (e) => {
    e.preventDefault();
    setProfilHata('');
    setProfilMesaj('');
    const token = localStorage.getItem('adayToken');
    try {
      await api.put('/AdayAuth/profil', profilBilgileri, {
         headers: { Authorization: 'Bearer ' + token }
      });
      setProfilMesaj('Profiliniz başarıyla güncellendi.');
      setProfilDuzenleModu(false);
    } catch(err) {
      setProfilHata('Profil güncellenemedi.');
    }
  };

  const handleVarsayilanYap = async (id) => {
    try {
      await api.put(`/AdayCv/aktif-yap/${id}`);
      verileriGetir();
      setMesaj('Seçilen CV aktif hale getirildi.');
      setTimeout(() => setMesaj(''), 3000);
    } catch (err) {
      setHata('Aktif CV değiştirilirken hata oluştu.');
      setTimeout(() => setHata(''), 3000);
    }
  };

  const handleProfilSil = async () => {
    if(window.confirm("Profilinizi silmek istediğinize emin misiniz? Bu işlem geri alınamaz ve tüm başvurularınız, CV'leriniz silinecektir.")) {
      const token = localStorage.getItem('adayToken');
      try {
        await api.delete('/AdayAuth/profil', {
          headers: { Authorization: 'Bearer ' + token }
        });
        localStorage.removeItem('adayToken');
        localStorage.removeItem('adayEmail');
        navigate('/pozisyonlar');
      } catch(err) {
        setProfilHata('Profil silinirken bir hata oluştu.');
      }
    }
  };

  const handleProfilChange = (e) => {
    const { name, value } = e.target;
    setProfilBilgileri({ ...profilBilgileri, [name]: value });
  };

  return (
    <div className="h-screen bg-gray-50 p-4 sm:p-8 flex flex-col">
      <div className="flex-1 w-full bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden relative flex flex-col">
        
        <button 
          onClick={() => navigate('/pozisyonlar')}
          className="absolute top-6 right-6 text-gray-400 hover:text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-full p-2 transition-colors z-10"
          title="Kapat"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
          </svg>
        </button>

        <div className="p-4 sm:p-8 flex-1 flex flex-col min-h-0 overflow-y-auto">
          <h2 className="text-3xl font-extrabold text-gray-900 mb-8 shrink-0">Aday Profilim & CV Yönetimi</h2>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 flex-1">
            
            <div className="lg:col-span-1">
              <h3 className="text-xl font-bold text-gray-800 mb-4 border-b pb-2">Kişisel Bilgilerim</h3>
              
              {profilHata && <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm font-medium border border-red-100">{profilHata}</div>}
              {profilMesaj && <div className="bg-green-50 text-green-600 p-3 rounded-lg mb-4 text-sm font-medium border border-green-100">{profilMesaj}</div>}

              <div className="bg-white p-5 border border-gray-200 rounded-xl shadow-sm">
                {!profilDuzenleModu ? (
                  <div className="space-y-4">
                    <div>
                      <span className="block text-xs font-bold text-gray-500 uppercase tracking-wider">Ad Soyad</span>
                      <span className="text-gray-800 font-medium">{profilBilgileri.adSoyad || '-'}</span>
                    </div>
                    <div>
                      <span className="block text-xs font-bold text-gray-500 uppercase tracking-wider">E-posta</span>
                      <span className="text-gray-800 font-medium">{profilBilgileri.email || '-'}</span>
                    </div>
                    <div>
                      <span className="block text-xs font-bold text-gray-500 uppercase tracking-wider">Telefon</span>
                      <span className="text-gray-800 font-medium">{profilBilgileri.telefon || '-'}</span>
                    </div>
                    <div>
                      <span className="block text-xs font-bold text-gray-500 uppercase tracking-wider">Üniversite</span>
                      <span className="text-gray-800 font-medium">{profilBilgileri.universite || '-'}</span>
                    </div>
                    <div>
                      <span className="block text-xs font-bold text-gray-500 uppercase tracking-wider">Bölüm</span>
                      <span className="text-gray-800 font-medium">{profilBilgileri.bolum || '-'}</span>
                    </div>
                    <div className="pt-4 border-t flex flex-col space-y-2">
                      <button 
                        onClick={() => setProfilDuzenleModu(true)}
                        className="w-full bg-indigo-50 text-indigo-700 hover:bg-indigo-100 px-4 py-2 rounded-lg text-sm font-bold transition-colors"
                      >
                        Bilgilerimi Düzenle
                      </button>
                      <button 
                        onClick={handleProfilSil}
                        className="w-full bg-red-50 text-red-600 hover:bg-red-100 px-4 py-2 rounded-lg text-sm font-bold transition-colors"
                      >
                        Profilimi Sil
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleProfilGuncelle} className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">Ad Soyad</label>
                      <input type="text" name="adSoyad" value={profilBilgileri.adSoyad} onChange={handleProfilChange} required className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">E-posta (Değiştirilemez)</label>
                      <input type="text" value={profilBilgileri.email} disabled className="w-full px-3 py-2 border border-gray-200 bg-gray-50 text-gray-500 rounded-md text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">Telefon</label>
                      <input type="tel" name="telefon" value={profilBilgileri.telefon} onChange={handleProfilChange} required className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">Üniversite</label>
                      <input type="text" name="universite" value={profilBilgileri.universite} onChange={handleProfilChange} className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">Bölüm</label>
                      <input type="text" name="bolum" value={profilBilgileri.bolum} onChange={handleProfilChange} className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500" />
                    </div>
                    <div className="pt-2 flex space-x-2">
                      <button type="submit" className="flex-1 bg-indigo-600 text-white hover:bg-indigo-700 px-3 py-2 rounded-lg text-sm font-bold">Kaydet</button>
                      <button type="button" onClick={() => setProfilDuzenleModu(false)} className="flex-1 bg-gray-200 text-gray-800 hover:bg-gray-300 px-3 py-2 rounded-lg text-sm font-bold">İptal</button>
                    </div>
                  </form>
                )}
              </div>
            </div>

            <div className="lg:col-span-1">
              <h3 className="text-xl font-bold text-gray-800 mb-4 border-b pb-2">CV İşlemleri</h3>
              
              {hata && <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm font-medium border border-red-100">{hata}</div>}
              {mesaj && <div className="bg-green-50 text-green-600 p-3 rounded-lg mb-4 text-sm font-medium border border-green-100">{mesaj}</div>}

              <form onSubmit={handleUpload} className="mb-6 p-5 border border-gray-200 rounded-xl bg-gray-50 shadow-sm">
                <input 
                  id="cvFileInput"
                  type="file" 
                  accept=".pdf,.doc,.docx"
                  onChange={(e) => setSecilenDosya(e.target.files[0])}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 mb-4"
                />
                <button 
                  type="submit"
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-lg text-sm font-bold shadow-sm transition-colors"
                >
                  Yükle
                </button>
              </form>

              <div className="mb-6 flex flex-col space-y-2">
                <div className="flex items-center justify-center space-x-4 mb-2">
                  <div className="flex-1 border-t border-gray-200"></div>
                  <span className="text-gray-400 text-xs font-bold uppercase tracking-wider">VEYA</span>
                  <div className="flex-1 border-t border-gray-200"></div>
                </div>
                <button 
                  onClick={() => setIsCvBuilderOpen(true)}
                  className="w-full bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 px-4 py-2.5 rounded-lg text-sm font-bold shadow-sm transition-colors flex items-center justify-center space-x-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                  <span>CV Taslak Oluşturucu ile CV Hazırla</span>
                </button>
              </div>

              {cvler.length === 0 ? (
                <div className="bg-orange-50 border border-orange-100 p-4 rounded-lg text-orange-700 text-sm">
                  Henüz kayıtlı bir CV'niz bulunmuyor. Başvuru yapabilmek için CV yüklemelisiniz.
                </div>
              ) : (
                <ul className="space-y-3">
                  {cvler.map((cv) => (
                    <li key={cv.id} className="flex justify-between items-center p-4 border border-gray-200 rounded-xl bg-white shadow-sm hover:shadow-md transition-shadow">
                      <div className="flex-1 min-w-0 mr-3">
                        <span className="font-semibold text-gray-800 block truncate" title={cv.dosyaAdi}>{cv.dosyaAdi}</span>
                        <span className="text-xs text-gray-500">{new Date(cv.yuklemeTarihi).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {cv.varsayilanMi && (
                          <span className="bg-indigo-100 text-indigo-800 text-xs px-3 py-1 rounded-full font-bold">Aktif CV</span>
                        )}
                        <a 
                          href={`https://localhost:7198/${(cv.dosyaYolu || '').replace(/\\/g, '/')}`} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-indigo-600 hover:text-indigo-800 hover:bg-indigo-50 px-2 py-1.5 rounded-lg transition-colors text-sm font-bold flex items-center"
                          title="CV'yi Görüntüle"
                        >
                          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path></svg>
                          Görüntüle
                        </a>
                        {!cv.varsayilanMi && (
                          <button
                            onClick={() => handleVarsayilanYap(cv.id)}
                            className="text-emerald-600 hover:text-emerald-800 hover:bg-emerald-50 px-2 py-1.5 rounded-lg transition-colors text-sm font-bold flex items-center"
                            title="Bu CV'yi Aktif/Varsayılan Yap"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                          </button>
                        )}
                        <button
                          onClick={async () => {
                            if (window.confirm(`"${cv.dosyaAdi}" CV'sini silmek istediğinize emin misiniz?`)) {
                              try {
                                await api.delete(`/AdayCv/sil/${cv.id}`);
                                verileriGetir();
                                setMesaj('CV başarıyla silindi.');
                              } catch (err) {
                                setHata('CV silinirken bir hata oluştu.');
                              }
                            }
                          }}
                          className="text-red-400 hover:text-red-600 hover:bg-red-50 p-1.5 rounded-lg transition-colors"
                          title="CV'yi Sil"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="lg:col-span-1 flex flex-col min-h-0">
              <h3 className="text-xl font-bold text-gray-800 mb-4 border-b pb-2 shrink-0">Başvurularım</h3>
              
              {basvurular.length === 0 ? (
                <div className="bg-gray-50 border border-gray-200 p-6 rounded-xl text-center text-gray-500 text-sm">
                  Henüz bir ilana başvurmadınız.
                </div>
              ) : (
                <div className="space-y-4 flex-1 overflow-y-auto pr-2 pb-4">
                  {basvurular.map((basvuru) => (
                    <div key={basvuru.id} className="p-4 border border-gray-200 rounded-xl bg-white shadow-sm relative overflow-hidden">
                      <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500"></div>
                      
                      <h4 className="font-bold text-gray-900 text-md mb-1">{basvuru.ilan?.baslik || basvuru.ilanBaslik || "Bilinmeyen İlan"}</h4>
                      
                      <div className="flex justify-between items-center text-xs mb-3">
                        <span className="text-gray-500">{new Date(basvuru.basvuruTarihi).toLocaleDateString()}</span>
                        <span className="font-mono bg-gray-100 px-2 py-0.5 rounded text-gray-700 font-medium">#{basvuru.basvuruNumarasi}</span>
                      </div>

                      <div className="flex flex-col space-y-3 pt-3 border-t border-gray-100">
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600 text-xs font-medium">Durum:</span>
                          <span className={`px-2 py-1 rounded-full text-xs font-bold ${basvuru.durum === 'Onaylandı' || basvuru.durum === 'Onaylandi' ? 'bg-green-100 text-green-700' : basvuru.durum === 'Reddedildi' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>
                            {basvuru.durum === 'Onaylandi' ? 'Onaylandı' : (basvuru.durum || 'Bekliyor')}
                          </span>
                        </div>
                        
                        {basvuru.aiDurum === 'Atandı' && (
                          <div className="flex items-center justify-between bg-indigo-50 p-2 rounded-lg border border-indigo-100">
                            <span className="text-indigo-700 text-xs font-bold flex items-center">
                              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                              Atanmış AI Mülakatınız Var
                            </span>
                            <button
                              onClick={() => setSecilenMulakat(basvuru)}
                              className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-3 py-1.5 rounded shadow-sm transition-colors"
                            >
                              Çöz
                            </button>
                          </div>
                        )}
                        {basvuru.aiDurum === 'Tamamlandı' && (
                          <div className="flex items-center justify-between bg-green-50 p-2 rounded-lg border border-green-100 flex-wrap gap-2">
                            <span className="text-green-700 text-xs font-bold flex items-center">
                              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                              AI Mülakat Tamamlandı
                            </span>
                            <div className="flex gap-2">
                              {basvuru.aiPuan !== null && (
                                  <span className="bg-green-200 text-green-800 text-xs px-2 py-1 rounded-full font-bold flex items-center">
                                  {basvuru.aiPuan} Puan
                                  </span>
                              )}
                              <button 
                                onClick={() => raporGoster(basvuru)}
                                className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-3 py-1 rounded shadow transition-colors"
                              >
                                Raporu İncele
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>

        </div>
      </div>
      <CvBuilder 
        isOpen={isCvBuilderOpen} 
        onClose={() => setIsCvBuilderOpen(false)} 
        adayId={profilBilgileri.id}
        onSave={() => {
          setIsCvBuilderOpen(false);
          verileriGetir();
        }}
      />
      {secilenMulakat && (
        <AiMulakatModal 
          basvuru={secilenMulakat}
          onClose={() => setSecilenMulakat(null)}
          onComplete={() => {
            setSecilenMulakat(null);
            verileriGetir();
          }}
        />
      )}
      {raporBasvuru && (
        <AiRaporModal 
          aiSonuc={raporBasvuru}
          onClose={() => setRaporBasvuru(null)}
        />
      )}
    </div>
  );
};

export default AdayProfil;
