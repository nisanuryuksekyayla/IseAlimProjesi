import React, { useState, useEffect } from 'react';

// Backend API Base URL
const API_URL = "https://localhost:7198/api";

const AcikPozisyonlar = () => {
  const [secilenIlan, setSecilenIlan] = useState(null);
  const [formAcik, setFormAcik] = useState(false);
  
  const [adSoyad, setAdSoyad] = useState('');
  const [eposta, setEposta] = useState('');
  const [telefon, setTelefon] = useState('');
  const [cvDosyaAdi, setCvDosyaAdi] = useState(''); 
  const [cvDosyaYolu, setCvDosyaYolu] = useState(''); 
  
  const [basariMesaji, setBasariMesaji] = useState(false);
  const [sorguEkraniAcik, setSorguEkraniAcik] = useState(false);
  const [sorguEposta, setSorguEposta] = useState('');
  const [sorguSonuclari, setSorguSonuclari] = useState(null);
  
  const [tumIlanlar, setTumIlanlar] = useState([]);
  const [onayliSayilari, setOnayliSayilari] = useState({});
  
  // Aday giriş yapmışsa CV'lerini getireceğiz
  const [kayitliCvler, setKayitliCvler] = useState([]);
  const [seciliKayitliCv, setSeciliKayitliCv] = useState('');
  
  const [kullaniciBasvurulari, setKullaniciBasvurulari] = useState([]);
  
  // 🔍 FİLTRELEME VE ARAMA STATE'LERİ
  const [aramaMetni, setAramaMetni] = useState('');
  const [secilenDepartman, setSecilenDepartman] = useState('Tümü');
  const [secilenSektor, setSecilenSektor] = useState('Tümü');

  const verileriGuncelle = async () => {
    try {
        const ilanlarRes = await fetch(`${API_URL}/Ilanlar`);
        if (ilanlarRes.ok) {
          const ilanlarData = await ilanlarRes.json();
          const temizIlanlar = ilanlarData.map(i => ({...i, sektor: i.sektor?.trim()}));
          setTumIlanlar(temizIlanlar);
        }
      const basvurularRes = await fetch(`${API_URL}/Basvurular`);
      if (basvurularRes.ok) {
        const basvurularData = await basvurularRes.json();
        const sayilar = {};
        setTumIlanlar(prevIlanlar => {
          prevIlanlar.forEach(ilan => {
            sayilar[ilan.baslik] = basvurularData.filter(
              b => (b.ilan ? b.ilan.baslik : b.ilanBaslik) === ilan.baslik && b.durum === 'Onaylandı'
            ).length;
          });
          return prevIlanlar;
        });
        setOnayliSayilari(sayilar);
      }
      
      const token = localStorage.getItem('adayToken');
      if (token) {
        const cvlerRes = await fetch(`${API_URL}/AdayCv/listem`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (cvlerRes.ok) {
          const cvlerData = await cvlerRes.json();
          setKayitliCvler(cvlerData);
        }
      }
      
      const adayEmail = localStorage.getItem('adayEmail');
      if (adayEmail) {
        const basvuruResponse = await fetch(`${API_URL}/Basvurular/durum-sorgula/${adayEmail}`);
        if (basvuruResponse.ok) {
          const bData = await basvuruResponse.json();
          setKullaniciBasvurulari(bData);
        }
      }
    } catch (error) {
      console.error("Veriler API'den çekilirken hata oluştu:", error);
    }
  };

  useEffect(() => {
    verileriGuncelle();
  }, []);

  const dosyaYukle = async (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) { 
        alert("CV dosya boyutu 2MB'dan küçük olmalıdır.");
        e.target.value = null;
        return;
      }
      
      const formData = new FormData();
      formData.append("dosya", file);
      
      try {
        const response = await fetch(`${API_URL}/Dosya/cv-yukle`, {
          method: 'POST',
          body: formData 
        });
        
        if (response.ok) {
          const data = await response.json();
          setCvDosyaYolu(data.dosyaAdi || data.dosyaYolu); 
          setCvDosyaAdi(file.name);
        } else {
          alert("Dosya yüklenirken sunucu hatası oluştu.");
          e.target.value = null;
        }
      } catch (error) {
        console.error("Dosya yükleme hatası:", error);
      }
    }
  };

  const basvuruGonder = async (e) => {
    e.preventDefault();
    
    // 1. Kontenjan ve Tarih Kontrolü
    const limit = secilenIlan.kabulLimiti || 2;
    const anlikOnayli = onayliSayilari[secilenIlan.baslik] || 0;
    const bitisTarihiStr = secilenIlan.bitisTarihi ? secilenIlan.bitisTarihi.split('T')[0] : "2099-01-01";
    
    if (anlikOnayli >= limit || new Date().toISOString().split('T')[0] > bitisTarihiStr) {
      alert("Üzgünüz, bu ilanın süresi veya kontenjanı doldu.");
      verileriGuncelle();
      setFormAcik(false);
      return;
    }
    
    // 2. Eksik Alan ve Geçerlilik Kontrolü
    if (!adSoyad || !eposta || !telefon) {
      alert("Lütfen kişisel bilgilerinizi eksiksiz doldurun!");
      return;
    }
    
    // Geçerli E-posta Doğrulaması (Regex)
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(eposta)) {
      alert("Lütfen geçerli bir e-posta adresi giriniz! (Örn: isim@sirket.com)");
      return;
    }

    // CV Zorunluluğu Uyarı Katılaştırması
    if (!cvDosyaYolu) {
      alert("Öncelikle CV yükleyin! Başvurunuz CV'niz olmadan değerlendirmeye alınamaz.");
      return;
    }
    
    try {
      // 3. Mükerrer Başvuru Kontrolü
      const kontrolRes = await fetch(`${API_URL}/Basvurular`);
      if (kontrolRes.ok) {
        const mevcutBasvurular = await kontrolRes.json();
        const dahaOnceBasvurmus = mevcutBasvurular.some(
          b => b.eposta && b.eposta.trim().toLowerCase() === eposta.trim().toLowerCase() && b.ilanId === secilenIlan.id
        );
        
        if (dahaOnceBasvurmus) {
          alert("Bu e-posta adresiyle bu pozisyona zaten bir başvurunuz bulunuyor!");
          return;
        }
      }
      
      // 4. Yeni Başvuruyu Gönderme
      const yeniBasvuru = {
        ilanId: secilenIlan.id,
        adSoyad: adSoyad,
        eposta: eposta, 
        telefon: telefon, 
        cvYolu: cvDosyaYolu,
        durum: "Beklemede",
        ilanBaslik: secilenIlan.baslik
      };
      
      const response = await fetch(`${API_URL}/Basvurular`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(yeniBasvuru)
      });
      
      if (response.ok) {
        const responseData = await response.json();
        const takipNo = responseData.takipNumarasi || responseData.TakipNumarasi || "Bilinmiyor";
        alert(`Tebrikler! Başvurunuz başarıyla alındı.\nTakip Numaranız: ${takipNo}\n\nLütfen bu numarayı not ediniz.`);
        setBasariMesaji(true);
        setAdSoyad(''); setEposta(''); setTelefon(''); setCvDosyaYolu(''); setCvDosyaAdi('');
        verileriGuncelle();
        setFormAcik(false);
      } else {
        alert("Başvuru kaydedilirken bir hata oluştu.");
      }
    } catch (error) {
      console.error("Başvuru hatası:", error);
      alert("İşlem sırasında bir sunucu hatası oluştu.");
    }
  };

  const durumuSorgula = async (e) => {
    e.preventDefault();
    if (!sorguEposta) return;
    
    try {
      const response = await fetch(`${API_URL}/Basvurular`);
      if (response.ok) {
        const tumBasvurular = await response.json();
        const bulunanlar = tumBasvurular.filter(
          b => b.eposta && b.eposta.trim().toLowerCase() === sorguEposta.trim().toLowerCase()
        );
        setSorguSonuclari(bulunanlar);
      } else {
        setSorguSonuclari([]);
      }
    } catch (error) {
      console.error("Sorgulama hatası:", error);
      setSorguSonuclari([]);
    }
  };

  // 🔍 Filtrelenmiş İlanlar Listesi Hesaplama
  const filtrelenmisIlanlar = tumIlanlar.filter(ilan => {
    const uygunBaslik = ilan.baslik.toLocaleLowerCase('tr-TR').includes(aramaMetni.toLocaleLowerCase('tr-TR'));
    const uygunDepartman = secilenDepartman === 'Tümü' || ilan.departman === secilenDepartman;
    const uygunSektor = secilenSektor === 'Tümü' || ilan.sektor === secilenSektor;
    return uygunBaslik && uygunDepartman && uygunSektor;
  });
  
  // Benzersiz departman ve sektör listesi
  const departmanlar = ['Tümü', ...new Set(tumIlanlar.map(i => i.departman).filter(Boolean))];
  const sektorler = ['Tümü', ...new Set(tumIlanlar.map(i => i.sektor).filter(Boolean))];
  
  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      {sorguEkraniAcik && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-8 shadow-2xl relative">
            <button onClick={() => { setSorguEkraniAcik(false); setSorguSonuclari(null); setSorguEposta(''); }} className="absolute top-4 right-4 text-gray-400 font-bold bg-gray-100 w-8 h-8 rounded-full flex items-center justify-center">&times;</button>
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Başvuru Sorgula</h2>
              <p className="text-sm text-gray-500 mt-1">Başvuru yaptığınız e-posta adresini giriniz.</p>
            </div>
            <form onSubmit={durumuSorgula} className="flex gap-2 mb-6">
              <input type="email" placeholder="E-posta adresiniz..." value={sorguEposta} onChange={(e) => setSorguEposta(e.target.value)} className="flex-1 px-4 py-3 border border-gray-300 rounded-xl text-sm bg-white" required />
              <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-xl text-sm">Sorgula</button>
            </form>
            
            {sorguSonuclari !== null && (
              <div className="border-t pt-4 space-y-3">
                {sorguSonuclari.length > 0 ? (
                  sorguSonuclari.map((b, i) => {
                    const eslesenIlan = tumIlanlar.find(ilan => ilan.id === b.ilanId);
                    const kesinBaslik = eslesenIlan ? eslesenIlan.baslik : "İlan Bilgisi";
                    return (
                      <div key={i} className="bg-gray-50 p-4 rounded-xl flex justify-between items-center text-sm border">
                        <div>
                          <p className="font-bold text-gray-900">{kesinBaslik}</p>
                          <p className="text-xs text-gray-500">{b.adSoyad || b.eposta}</p>
                        </div>
                        <span className={`px-3 py-1 text-xs font-bold rounded-lg ${b.durum === 'Onaylandı' ? 'bg-green-100 text-green-800' : b.durum === 'Reddedildi' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'}`}>
                          {b.durum}
                        </span>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-center text-red-500 text-sm font-medium">Bu e-posta adresine ait başvuru bulunamadı.</p>
                )}
              </div>
            )}
           
          </div>
        </div>
      )}
      
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
          <div>
            <span className="text-xs font-bold text-indigo-600 bg-indigo-100 px-3 py-1 rounded-full uppercase tracking-wider">Kariyer Kapısı</span>
            <h1 className="text-3xl font-extrabold text-gray-900 mt-2">Açık Pozisyonlar</h1>
          </div>
          <div className="flex items-center gap-3 w-full md:w-auto">
            <button onClick={() => setSorguEkraniAcik(true)} className="bg-white border px-4 py-2.5 rounded-xl text-sm font-bold shadow-sm hover:bg-gray-50 whitespace-nowrap">🔍 Başvurumu Sorgula</button>
          </div>
        </div>
        
        {/* 🔍 ARAMA VE SEKTÖR/DEPARTMAN FİLTRELEME ÇUBUĞU */}
        <div className="bg-white p-4 rounded-2xl shadow-sm border mb-8 flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <input 
              type="text" 
              placeholder="Pozisyon adı veya anahtar kelime ara..." 
              value={aramaMetni}
              onChange={(e) => setAramaMetni(e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div className="w-full md:w-48">
            <select 
              value={secilenDepartman}
              onChange={(e) => setSecilenDepartman(e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {departmanlar.map((dep, idx) => (
                <option key={idx} value={dep}>{dep === 'Tümü' ? 'Tüm Departmanlar' : dep}</option>
              ))}
            </select>
          </div>
          <div className="w-full md:w-48">
            <select 
              value={secilenSektor}
              onChange={(e) => setSecilenSektor(e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {sektorler.map((sek, idx) => (
                <option key={idx} value={sek}>{sek === 'Tümü' ? 'Tüm Sektörler' : sek}</option>
              ))}
            </select>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {filtrelenmisIlanlar.map((ilan) => {
            const limit = ilan.kabulLimiti || 2;
            const onayli = onayliSayilari[ilan.baslik] || 0;
            const kalanKontenjan = Math.max(0, limit - onayli);
            const sonTarihStr = ilan.bitisTarihi ? ilan.bitisTarihi.split('T')[0] : "2099-01-01";
            const kapali = kalanKontenjan <= 0 || new Date().toISOString().split('T')[0] > sonTarihStr;
            const kullaniciBasvurusu = kullaniciBasvurulari.find(b => b.ilanId === ilan.id);
            
            return (
              <div key={ilan.id} className="bg-white rounded-2xl shadow-sm border overflow-hidden flex flex-col justify-between hover:shadow-md transition-shadow">
                <div>
                  <div className="relative">
                    <img 
                      src={(ilan.resimYolu && ilan.resimYolu.trim() !== "" && ilan.resimYolu !== "varsayilan.jpg") ? ilan.resimYolu : "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=600&auto=format&fit=crop&q=80"} 
                      alt={ilan.baslik} 
                      className="w-full h-48 object-cover bg-gray-100" 
                    />
                    {kapali && (
                      <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                        <span className="bg-red-600 text-white text-xs font-bold px-3 py-1.5 rounded-full uppercase">İlan Kapandı ❌</span>
                      </div>
                    )}
                  </div>
                  <div className="p-6">
                    <div className="flex gap-2">
                        <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-md">{ilan.departman}</span>
                        {ilan.sektor && <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-md">{ilan.sektor}</span>}
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mt-3">{ilan.baslik}</h3>
                    <p className="text-xs text-gray-400 mt-1">{ilan.lokasyon}</p>
                    <div className="mt-4 pt-4 border-t text-xs text-gray-500 space-y-1">
                      <p>👥 Kalan Kontenjan: <strong className="text-indigo-600 font-bold">{kalanKontenjan} Kişi</strong></p>
                      <p>⏳ Son Başvuru: <strong className="text-gray-800">{sonTarihStr}</strong></p>
                    </div>
                  </div>
                </div>
                <div className="p-6 pt-0 space-y-2">
                  {kullaniciBasvurusu ? (
                    <div className="w-full bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-center">
                      <p className="text-emerald-700 font-bold text-sm mb-1">✅ Başvuruldu</p>
                      <p className="text-xs text-gray-600">Takip No: <strong className="text-gray-900">{kullaniciBasvurusu.basvuruNumarasi}</strong></p>
                    </div>
                  ) : (
                    <button onClick={() => { setSecilenIlan(ilan); setFormAcik(false); setBasariMesaji(false); }} className={`w-full font-bold py-2.5 rounded-xl text-sm transition-colors ${kapali ? 'bg-gray-100 text-gray-400 cursor-not-allowed border' : 'bg-gray-900 hover:bg-black text-white'}`}>
                      {kapali ? "İlan Kapandı" : "Detayları İncele & Başvur"}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
          {filtrelenmisIlanlar.length === 0 && <div className="col-span-3 text-center py-12 text-gray-400 font-medium">Arama kriterinize uygun pozisyon bulunamadı.</div>}
        </div>
        
        {secilenIlan && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 overflow-y-auto">
            <div className="bg-white rounded-2xl max-w-2xl w-full p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto">
              <button onClick={() => { setSecilenIlan(null); setFormAcik(false); setBasariMesaji(false); }} className="absolute top-4 right-4 text-gray-400 font-bold bg-gray-100 w-8 h-8 rounded-full flex items-center justify-center">&times;</button>
              
              <img 
                src={(secilenIlan.resimYolu && secilenIlan.resimYolu.trim() !== "" && secilenIlan.resimYolu !== "varsayilan.jpg") ? secilenIlan.resimYolu : "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=600&auto=format&fit=crop&q=80"} 
                alt={secilenIlan.baslik} 
                className="w-full h-56 object-cover rounded-xl mb-6 bg-gray-100" 
              />
              
              <div className="flex gap-2 mt-4">
                  <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-md">{secilenIlan.departman}</span>
                  {secilenIlan.sektor && <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-md">{secilenIlan.sektor}</span>}
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mt-2">{secilenIlan.baslik}</h2>
              <p className="text-xs text-gray-400 mb-4">{secilenIlan.lokasyon}</p>
              
              <div className="bg-indigo-50/50 border border-indigo-100 rounded-xl p-4 mb-6 flex justify-between items-center text-xs font-semibold text-indigo-900">
                <span>👥 Kalan Kontenjan: <strong className="text-lg">{Math.max(0, (secilenIlan.kabulLimiti || 2) - (onayliSayilari[secilenIlan.baslik] || 0))}</strong></span>
                <span>⏳ Son Tarih: {secilenIlan.bitisTarihi ? secilenIlan.bitisTarihi.split('T')[0] : ''}</span>
              </div>
              
              <div className="prose text-sm text-gray-600 mb-8 border-t border-b py-4" dangerouslySetInnerHTML={{ __html: secilenIlan.htmlIcerik || (secilenIlan.aciklama ? secilenIlan.aciklama.replace(/\n/g, '<br/>') : "Açıklama bulunmuyor.") }} />
              
              {!formAcik ? (
                <button onClick={() => setFormAcik(true)} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl text-sm transition-colors shadow-sm">Bu Pozisyona Başvur</button>
              ) : (
                <form onSubmit={basvuruGonder} className="space-y-4 bg-gray-50 p-6 rounded-xl border">
                  <h3 className="text-md font-bold text-gray-800">Başvuru Bilgileri</h3>
                  {basariMesaji && <div className="bg-green-100 text-green-800 p-3 rounded-xl text-xs font-semibold text-center">🎉 Başvurunuz başarıyla kaydedildi! İK ekibimiz sizinle iletişime geçecektir.</div>}
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Ad Soyad</label>
                    <input type="text" value={adSoyad} onChange={(e) => setAdSoyad(e.target.value)} className="w-full px-4 py-2.5 border rounded-xl text-sm bg-white" required />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">E-Posta</label>
                    <input type="email" value={eposta} onChange={(e) => setEposta(e.target.value)} className="w-full px-4 py-2.5 border rounded-xl text-sm bg-white" required />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Telefon</label>
                    <input type="tel" value={telefon} onChange={(e) => setTelefon(e.target.value)} className="w-full px-4 py-2.5 border rounded-xl text-sm bg-white" required />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">CV Yükle veya Seç</label>
                    {kayitliCvler.length > 0 && (
                      <div className="mb-2">
                        <select 
                          value={seciliKayitliCv} 
                          onChange={(e) => {
                            setSeciliKayitliCv(e.target.value);
                            if(e.target.value) {
                              const secilen = kayitliCvler.find(cv => cv.dosyaYolu === e.target.value);
                              if (secilen) {
                                setCvDosyaYolu(secilen.dosyaYolu);
                                setCvDosyaAdi(secilen.dosyaAdi);
                              }
                            } else {
                              setCvDosyaYolu('');
                              setCvDosyaAdi('');
                            }
                          }}
                          className="w-full px-4 py-2 border rounded-xl text-sm bg-gray-50 focus:outline-none focus:ring-1 focus:ring-indigo-500 mb-2"
                        >
                          <option value="">-- Profilimdeki CV'lerden Seç --</option>
                          {kayitliCvler.map(cv => (
                            <option key={cv.id} value={cv.dosyaYolu}>{cv.dosyaAdi}</option>
                          ))}
                        </select>
                        <span className="block text-xs text-center text-gray-400 mb-2 font-semibold">VEYA YENİ YÜKLE</span>
                      </div>
                    )}
                    <input type="file" accept=".pdf,.doc,.docx" onChange={(e) => { setSeciliKayitliCv(''); dosyaYukle(e); }} className="w-full px-4 py-2 border rounded-xl text-sm bg-white" required={!cvDosyaYolu} />
                    {cvDosyaAdi && <p className="text-xs text-emerald-600 mt-1 font-medium">Seçilen dosya: {cvDosyaAdi}</p>}
                  </div>
                  <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl text-sm transition-colors shadow-sm mt-4">Başvuruyu Tamamla</button>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AcikPozisyonlar;
