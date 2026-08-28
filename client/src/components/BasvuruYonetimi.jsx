import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api'; 
import AiRaporModal from './AiRaporModal';
import YoneticiNotlariModal from './YoneticiNotlariModal';
import AdayDetayDrawer from './AdayDetayDrawer';
import ReferansCvModal from './ReferansCvModal';

const BasvuruYonetimi = () => {
  const [acikMenuId, setAcikMenuId] = useState(null); 
  const [basvurular, setBasvurular] = useState([]);
  const navigate = useNavigate();
  
  const [tumIlanlarAdmin, setTumIlanlarAdmin] = useState([]); 
  
  const [aramaMetni, setAramaMetni] = useState('');
  const [secilenDurumFiltresi, setSecilenDurumFiltresi] = useState('Tümü');
  const [secilenPozisyonFiltresi, setSecilenPozisyonFiltresi] = useState('Tümü');
  const [secilenSektorFiltresiAdmin, setSecilenSektorFiltresiAdmin] = useState('Tümü');
  const [aktifSekme, setAktifSekme] = useState('basvurular'); 
  
  // SAYFALAMA STATE'LERİ
  const [aktifSayfa, setAktifSayfa] = useState(1);
  const sayfaBasinaKayit = 5;
  
  // MÜLAKAT (GOOGLE CALENDAR) STATE'LERİ
  const [mulakatModalAcik, setMulakatModalAcik] = useState(false);
  const [notModalAcik, setNotModalAcik] = useState(false);
  const [notAday, setNotAday] = useState(null);
  const [islemYapilanBasvuru, setIslemYapilanBasvuru] = useState(null);
  const [mulakatTarihi, setMulakatTarihi] = useState('');
  const [mulakatSaat, setMulakatSaat] = useState('');

  const [yeniBaslik, setYeniBaslik] = useState('');
  const [yeniDepartman, setYeniDepartman] = useState('');
  const [yeniSektor, setYeniSektor] = useState('');
  const [yeniLokasyon, setYeniLokasyon] = useState('');
  const [yeniLimit, setYeniLimit] = useState(2);
  const [yeniSonTarih, setYeniSonTarih] = useState('');
  const [secilenAdayDetay, setSecilenAdayDetay] = useState(null);
  const [referansModalAcik, setReferansModalAcik] = useState(false);
  const [minimumPuan, setMinimumPuan] = useState(0);
  const [yeniAciklama, setYeniAciklama] = useState('');
  const [yeniResim, setYeniResim] = useState('');
  
  const [duzenlemeModu, setDuzenlemeModu] = useState(false);
  const [editId, setEditId] = useState(null);
  const [editBaslik, setEditBaslik] = useState('');
  const [editDepartman, setEditDepartman] = useState('');
  const [editSektor, setEditSektor] = useState('');
  const [editLokasyon, setEditLokasyon] = useState('');
  const [editLimit, setEditLimit] = useState(2);
  const [editSonTarih, setEditSonTarih] = useState('');
  const [editAciklama, setEditAciklama] = useState('');
  const [editResim, setEditResim] = useState('');
  const [yeniSorumluluklar, setYeniSorumluluklar] = useState('');
  const [yeniGereksinimler, setYeniGereksinimler] = useState('');
  const [yeniCalismaTuru, setYeniCalismaTuru] = useState('');
  const [yeniDeneyimSeviyesi, setYeniDeneyimSeviyesi] = useState('');
  const [yeniAyricaliklar, setYeniAyricaliklar] = useState('');
  const [editSorumluluklar, setEditSorumluluklar] = useState('');
  const [editGereksinimler, setEditGereksinimler] = useState('');
  const [editCalismaTuru, setEditCalismaTuru] = useState('');
  const [editDeneyimSeviyesi, setEditDeneyimSeviyesi] = useState('');
  const [editAyricaliklar, setEditAyricaliklar] = useState('');

  // PROFİL STATE'LERİ
  const [profilEposta, setProfilEposta] = useState('');
  
  // YAPAY ZEKA (AI) STATE'LERİ
  const [aiModalAcik, setAiModalAcik] = useState(false);
  const [aiSonuc, setAiSonuc] = useState(null);
  const [aiYukleniyor, setAiYukleniyor] = useState(false);
  const [aiBasvuru, setAiBasvuru] = useState(null);
  const [profilSicilNo, setProfilSicilNo] = useState('');
  const [profilMevcutSifre, setProfilMevcutSifre] = useState('');
  const [profilYeniSifre, setProfilYeniSifre] = useState('');
  const [profilMesaj, setProfilMesaj] = useState('');
  const [profilHata, setProfilHata] = useState('');

  
  useEffect(() => {
    const disariTiklama = (e) => {
      if (acikMenuId !== null && !e.target.closest('.dropdown-container')) {
        setAcikMenuId(null);
      }
    };
    document.addEventListener('click', disariTiklama);
    return () => document.removeEventListener('click', disariTiklama);
  }, [acikMenuId]);

  useEffect(() => {
    if (aktifSekme === 'profil') {
      profilVerileriniYukle();
    }
  }, [aktifSekme]);

  const profilVerileriniYukle = async () => {
    try {
      const response = await api.get('/Yoneticiler/profil');
      setProfilEposta(response.data.eposta);
      setProfilSicilNo(response.data.sicilNo);
    } catch (error) {
      
      console.error("Profil verileri yüklenirken hata:", error);
    }
  };

  const adminVerileriYukle = async () => {
    try {
      const ilanlarRes = await api.get('/Ilanlar');
      let ilanlarData = Array.isArray(ilanlarRes.data) ? ilanlarRes.data : [];
      ilanlarData = ilanlarData.map(i => ({
        ...i,
        sektor: i.sektor ? i.sektor.replace(/^:\s*/, '') : i.sektor
      }));
      setTumIlanlarAdmin(ilanlarData);
      const basvurularRes = await api.get('/Basvurular');
      setBasvurular(Array.isArray(basvurularRes.data) ? basvurularRes.data : []);
    } catch (error) {
      
      console.error("Veriler API'den çekilirken hata oluştu:", error);
      setTumIlanlarAdmin([]);
      setBasvurular([]);
    }
  };

  useEffect(() => {
    if (!localStorage.getItem('adminToken')) {
      navigate('/admin');
      return;
    }
    adminVerileriYukle();
  }, [navigate]);

  const cikisYap = (e) => {
    if (e && e.type === 'click' && e.target && e.target.tagName !== 'A') {
        if (!window.confirm("Çıkış yapmak istediğinize emin misiniz?")) {
            e.preventDefault();
            return;
        }
    } else if (!e || (e && !e.target)) {
        if (!window.confirm("Çıkış yapmak istediğinize emin misiniz?")) return;
    }
    localStorage.removeItem('adminToken');
    navigate('/admin');
  };

  const sifreDegistir = async (e) => {
    e.preventDefault();
    setProfilMesaj('');
    setProfilHata('');
    try {
      const response = await api.put('/Yoneticiler/sifre-degistir', {
        mevcutSifre: profilMevcutSifre,
        yeniSifre: profilYeniSifre
      });
      setProfilMesaj(response.data.mesaj || "Şifreniz güncellendi.");
      setProfilMevcutSifre('');
      setProfilYeniSifre('');
    } catch (error) {
      
      setProfilHata(error.response?.data || "Şifre değiştirilemedi.");
    }
  };

  const profilSil = async () => {
    if (window.confirm("Hesabınızı kalıcı olarak silmek istediğinize emin misiniz? Bu işlem geri alınamaz!")) {
      try {
        await api.delete('/Yoneticiler/profil-sil');
        alert("Hesabınız silindi.");
        cikisYap();
      } catch (error) {
      
        setProfilHata("Hesap silinirken bir hata oluştu.");
      }
    }
  };

  const aiAnalizKapat = () => {
    setAiModalAcik(false);
    setAiSonuc(null);
    setAiBasvuru(null);
  };

  const aiAnalizGosterVeyaYap = async (basvuru) => {
    setAiBasvuru(basvuru);
    setAiModalAcik(true);
    setAcikMenuId(null);
    
    if (basvuru.aiDurum === 'Tamamlandı' || basvuru.aiPuan) {
      try {
        const cleanJson = (str) => {
            if (!str) return [];
            let raw = str.trim();
            if (raw.startsWith("```json")) raw = raw.substring(7);
            else if (raw.startsWith("```")) raw = raw.substring(3);
            if (raw.endsWith("```")) raw = raw.substring(0, raw.length - 3);
            return JSON.parse(raw.trim());
        };
        setAiSonuc({
            puan: basvuru.aiPuan,
            degerlendirme: basvuru.aiDegerlendirme,
            sorular: cleanJson(basvuru.aiSorular),
            adayCevaplari: cleanJson(basvuru.aiAdayCevaplari),
            durum: 'Tamamlandı'
        });
      } catch(e) {
          console.error("AI parse hatası", e);
      }
      return;
    }

    if (basvuru.aiDurum === 'Atandı') {
       setAiSonuc({ durum: 'Atandı' });
       return;
    }

    if (basvuru.durum === 'Onaylandı') {
        setAiSonuc({ durum: 'Onaylandı', onayMesaji: "Bu aday halihazırda onaylanmış durumda. Yeniden mülakat atanmasına gerek yoktur." });
        return;
    }

    setAiYukleniyor(true);
    setAiSonuc(null);
    try {
      const response = await api.post(`/YapayZeka/mulakat-ata/${basvuru.id}`);
      setAiSonuc({ durum: 'Atandı', mesaj: response.data.mesaj });
      adminVerileriYukle();
    } catch (error) {
      
      console.error("Yapay zeka mülakat atama hatası:", error);
      let errorMsg = error.response?.data?.mesaj || error.message;
      if (errorMsg.includes('quota') || errorMsg.includes('429')) {
          errorMsg = "Yapay Zeka (Gemini) API kotası dolmuştur. Lütfen daha sonra tekrar deneyin veya farklı bir API anahtarı kullanın.";
      }
      setAiSonuc({ durum: 'Hata', mesaj: errorMsg });
    } finally {
      setAiYukleniyor(false);
    }
  };

  const aiOnElemeYap = async (basvuru) => {
    setAcikMenuId(null);
    const tempDiv = document.createElement("div");
    tempDiv.innerHTML = "<div style=\"position:fixed;top:20px;right:20px;background:#4f46e5;color:white;padding:15px;border-radius:8px;z-index:9999;box-shadow:0 4px 6px rgba(0,0,0,0.1);\">CV Ön Eleme başlatıldı, lütfen bekleyin... (Bu işlem 15-20 saniye sürebilir)</div>";
    document.body.appendChild(tempDiv);
    try {
      const response = await api.post(`/YapayZeka/on-eleme/${basvuru.id}`);
      if(document.body.contains(tempDiv)) document.body.removeChild(tempDiv);
      alert(
        response.data.mesaj + "\n\n" + 
        "Skor: " + (response.data.puan || "Bilinmiyor") + "/100\n" +
        (response.data.uygunMu ? "Durum: Uygun" : "Durum: Uygun Değil") + "\n\n" +
        "Rapor: " + response.data.rapor
      );
      adminVerileriYukle();
    } catch (error) {
      if(document.body.contains(tempDiv)) document.body.removeChild(tempDiv);
      console.error("Ön eleme hatası:", error);
      let errorMsg = error.response?.data?.mesaj || error.message;
      if (errorMsg.includes('quota') || errorMsg.includes('429')) {
          errorMsg = "Yapay Zeka (Gemini) API kotası dolmuştur. Lütfen daha sonra tekrar deneyin veya arka plan uygulamasını yeniden başlatın.";
      }
      alert("Ön eleme işlemi başarısız oldu:\n\n" + errorMsg);
    }
  };

  const yeniIlanKaydet = async (e) => {
    e.preventDefault();
    if (!yeniBaslik || !yeniDepartman || !yeniLokasyon || !yeniSonTarih || !yeniAciklama) return;
    
    const yeniIlanData = {
      baslik: yeniBaslik.trim(),
      departman: yeniDepartman,
      sektor: yeniSektor,
      lokasyon: yeniLokasyon,
      kabulLimiti: Number(yeniLimit),
      aciklama: yeniAciklama, 
      htmlIcerik: yeniAciklama,
      
      resimYolu: yeniResim.trim() !== '' ? yeniResim.trim() : "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=600&auto=format&fit=crop&q=80",
      sorumluluklar: yeniSorumluluklar,
      gereksinimler: yeniGereksinimler,
      calismaTuru: yeniCalismaTuru,
      deneyimSeviyesi: yeniDeneyimSeviyesi,
      ayricaliklar: yeniAyricaliklar,

      baslangicTarihi: new Date().toISOString(),
      bitisTarihi: yeniSonTarih ? new Date(yeniSonTarih).toISOString() : new Date().toISOString()
    };

    try {
      await api.post('/Ilanlar', yeniIlanData);
      alert(`"${yeniBaslik}" pozisyonu başarıyla oluşturuldu!`);
      setYeniBaslik(''); setYeniDepartman(''); setYeniSektor(''); setYeniLokasyon(''); setYeniLimit(2); setYeniSonTarih(''); setYeniAciklama(''); setYeniResim(''); setYeniSorumluluklar(''); setYeniGereksinimler(''); setYeniCalismaTuru(''); setYeniDeneyimSeviyesi(''); setYeniAyricaliklar('');
      adminVerileriYukle(); 
      setAktifSekme('ilanYonetimi');
    } catch (error) {
      
      console.error(error);
      alert("İlan kaydedilirken hata oluştu.");
    }
  };

  const ilanSil = async (id, baslik) => {
    if (window.confirm(`"${baslik}" ilanını silmek istediğinize emin misiniz?`)) {
      try {
        await api.delete(`/Ilanlar/${id}`);
        adminVerileriYukle();
      } catch (error) {
      
        console.error("Silme hatası", error);
      }
    }
  };

  const ilanDuzenleAc = (ilan) => {
    setEditId(ilan.id);
    setEditBaslik(ilan.baslik);
    setEditDepartman(ilan.departman || '');
    setEditSektor(ilan.sektor || '');
    setEditLokasyon(ilan.lokasyon || '');
    setEditLimit(ilan.kabulLimiti || 2);
    setEditSonTarih(ilan.bitisTarihi ? ilan.bitisTarihi.split('T')[0] : '');
    
    setEditResim(ilan.resimYolu || '');
    setEditSorumluluklar(ilan.sorumluluklar || '');
    setEditGereksinimler(ilan.gereksinimler || '');
    setEditCalismaTuru(ilan.calismaTuru || '');
    setEditDeneyimSeviyesi(ilan.deneyimSeviyesi || '');
    setEditAyricaliklar(ilan.ayricaliklar || '');

    setEditAciklama(ilan.htmlIcerik || ilan.aciklama || '');
    setDuzenlemeModu(true);
  };

  const ilanGuncelleKaydet = async (e) => {
    e.preventDefault();
    const guncelIlan = {
      id: editId,
      baslik: editBaslik,
      departman: editDepartman,
      sektor: editSektor,
      lokasyon: editLokasyon,
      kabulLimiti: Number(editLimit),
      aciklama: editAciklama,
      htmlIcerik: editAciklama,
      
      resimYolu: editResim || "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=600&auto=format&fit=crop&q=80",
      sorumluluklar: editSorumluluklar,
      gereksinimler: editGereksinimler,
      calismaTuru: editCalismaTuru,
      deneyimSeviyesi: editDeneyimSeviyesi,
      ayricaliklar: editAyricaliklar,

      baslangicTarihi: new Date().toISOString(),
      bitisTarihi: new Date(editSonTarih).toISOString()
    };

    try {
      await api.put(`/Ilanlar/${editId}`, guncelIlan);
      alert(`"${editBaslik}" başarıyla güncellendi!`);
      setDuzenlemeModu(false);
      adminVerileriYukle();
    } catch (error) {
      
      console.error("Güncelleme hatası", error);
    }
  };

  const durumGuncelle = async (id, yeniDurum) => {
    try {
      await api.put(`/Basvurular/durum-guncelle/${id}`, { yeniDurum: yeniDurum });
      adminVerileriYukle();
    } catch (error) {
      
      console.error("Durum güncellenemedi", error);
    }
  };

  const onaylayiSor = async (basvuru) => {
    const ilan = tumIlanlarAdmin.find(i => i.id === basvuru.ilanId);
    if (!ilan) return;
    if (basvuru.durum && basvuru.durum.trim().toLowerCase() === 'onaylandı') {
      alert("Bu başvuru zaten onaylanmış!");
      return;
    }
    const limit = ilan.kabulLimiti || 2;
    const onayliSayisi = basvurular.filter(b => b.ilanId === basvuru.ilanId && b.durum?.trim().toLowerCase() === 'onaylandı').length;
    
    if (onayliSayisi >= limit) { 
      alert(`Maksimum kabul limiti (${limit} kişi) dolmuştur!`); 
      return; 
    }
    if (window.confirm(`${basvuru.adSoyad} adlı adayın başvurusunu onaylamak istediğinize emin misiniz?`)) { 
      durumGuncelle(basvuru.id, 'Onaylandı');
    }
  };

  const reddediyoSor = (id, ad) => {
    if (window.confirm(`${ad} adlı adayın başvurusunu reddetmek istediğinize emin misiniz?`)) { 
      durumGuncelle(id, 'Reddedildi'); 
    }
  };

  const basvuruSil = async (id) => {
    if (!window.confirm("Bu başvuruyu silmek istediğinize emin misiniz?")) return;
    try {
      await api.delete(`/Basvurular/${id}`);
      adminVerileriYukle();
    } catch (error) {
      
      console.error("Silme hatası", error);
    }
  };

  const cvIndir = (basvuru) => {
    const cvLinki = basvuru.cvYolu || basvuru.cvDosyaYolu || basvuru.dosyaYolu || basvuru.cv || basvuru.CvYolu;
    if (cvLinki && cvLinki.trim() !== '') {
      // Backend'deki akıllı indirme endpointini kullan, böylece dosya GUID gibi
      // eklemelere sahip olsa bile eşleşme yapılarak bulunup indirilecek.
      window.open(`https://localhost:7198/api/Basvurular/cv-indir/${basvuru.id}`, '_blank');
    } else {
      alert("Bu adaya ait yüklenmiş bir CV dosyası bulunmuyor.");
    }
  };

  // 🔥 GOOGLE TAKVİM MÜLAKAT PLANLAMA FONKSİYONU
  const mulakatGonder = async (e) => {
    e.preventDefault();
    if (!mulakatTarihi || !mulakatSaat) {
      alert("Lütfen tarih ve saat seçiniz.");
      return;
    }
    try {
      const datetimeStr = `${mulakatTarihi}T${mulakatSaat}:00`;
      const tarihObj = new Date(datetimeStr);
      const response = await api.post(`/Basvurular/mulakat-ayarla/${islemYapilanBasvuru.id}`, {
        tarih: tarihObj.toISOString()
      });
      const olusturulanLink = response.data.link;
        alert("Mülakat başarıyla planlandı. Toplantı daveti adayın e-posta adresine gönderildi.");
      
      setMulakatModalAcik(false);
      setMulakatTarihi('');
      setMulakatSaat('');
      adminVerileriYukle();
    } catch (error) {
      
      console.error("Mülakat ayarlama hatası", error);
      if (error.response?.data?.message) {
        alert(`Çakışma veya Hata:\n${error.response.data.message}`);
      } else {
        const hataDetayi = error.response?.data || error.message;
        alert(`Mülakat ayarlanamadı: ${JSON.stringify(hataDetayi)}`);
      }
    }
  };

  const exceleAktar = () => {
    let csvContent = "\uFEFFAd Soyad;Pozisyon;E-Posta;Telefon;Durum\r\n";
    basvurular.forEach((b) => {
      const ilanObj = tumIlanlarAdmin.find(i => i.id === b.ilanId);
      const gecerliBaslik = ilanObj ? ilanObj.baslik : (b.ilanBaslik || "Pozisyon Bilgisi");
      csvContent += `"${b.adSoyad || ''}";"${gecerliBaslik}";"${b.eposta || ''}";"${b.telefon || ''}";"${b.durum || ''}"\r\n`;
    });
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "basvuru_listesi.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filtrelenmisBasvurular = basvurular.filter((basvuru) => {
    const aramaMetniKucuk = aramaMetni.toLocaleLowerCase('tr-TR');
    const aramaKriteriTutuyor = basvuru.adSoyad?.toLocaleLowerCase('tr-TR').includes(aramaMetniKucuk) || 
                                basvuru.eposta?.toLocaleLowerCase('tr-TR').includes(aramaMetniKucuk) ||
                                basvuru.basvuruNumarasi?.toLocaleLowerCase('tr-TR').includes(aramaMetniKucuk);
    const durumNormalize = basvuru.durum?.trim().toLocaleLowerCase('tr-TR') || 'beklemede';
    const durumUyuyor = secilenDurumFiltresi === 'Tümü' 
        || (secilenDurumFiltresi === 'Beklemede' && (durumNormalize === 'bekliyor' || durumNormalize === 'beklemede'))
        || (secilenDurumFiltresi === 'Onaylandı' && (durumNormalize === 'onaylandı' || durumNormalize === 'onaylandi'))
        || (secilenDurumFiltresi === 'Reddedildi' && (durumNormalize === 'reddedildi' || durumNormalize === 'reddedildi'))
        || (secilenDurumFiltresi === 'Mülakat Planlandı' && (durumNormalize.includes('mulakat') || durumNormalize.includes('mülakat')))
          || (secilenDurumFiltresi === 'Mülakat Sonuçlandı' && (durumNormalize.includes('sonuçlandı') || durumNormalize.includes('sonuclandi') || basvuru.aiDurum === 'Tamamlandı'));
    
    const ilanObj = tumIlanlarAdmin.find(i => i.id === basvuru.ilanId);
    const ilanAdi = ilanObj ? ilanObj.baslik : basvuru.ilanBaslik;
    const pozisyonUyuyor = secilenPozisyonFiltresi === 'Tümü' || ilanAdi === secilenPozisyonFiltresi;
    
    const puanUygun = !minimumPuan || (basvuru.cvPuan != null && basvuru.cvPuan >= parseInt(minimumPuan));
    return aramaKriteriTutuyor && durumUyuyor && pozisyonUyuyor && puanUygun;
  });

  const toplamSayfaSayisi = Math.ceil(filtrelenmisBasvurular.length / sayfaBasinaKayit) || 1;
  const sonIndex = aktifSayfa * sayfaBasinaKayit;
  const ilkIndex = sonIndex - sayfaBasinaKayit;
  const mevcutBasvurular = filtrelenmisBasvurular.slice(ilkIndex, sonIndex);

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      
      {/* 📅ï¸  MÜLAKAT PLANLAMA MODALI */}
      {mulakatModalAcik && islemYapilanBasvuru && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl relative">
            <button onClick={() => setMulakatModalAcik(false)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 font-bold bg-gray-100 w-8 h-8 rounded-full flex items-center justify-center">&times;</button>
            <h3 className="text-lg font-bold text-gray-800 mb-1">Mülakat Planla</h3>
            <p className="text-sm text-gray-500 mb-4">{islemYapilanBasvuru.adSoyad} için tarih ve saat seçin. (Otomatik Google Meet oluşturulacaktır)</p>
            
            <form onSubmit={mulakatGonder} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Mülakat Tarihi</label>
                <input type="date" value={mulakatTarihi} onChange={(e) => setMulakatTarihi(e.target.value)} required min={new Date().toISOString().split("T")[0]} className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Mülakat Saati</label>
                <input type="time" value={mulakatSaat} onChange={(e) => setMulakatSaat(e.target.value)} required className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-indigo-500" />
              </div>
              <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 rounded-lg text-sm transition-colors shadow-sm mt-4 flex justify-center items-center gap-2">
                Takvime Ekle ve Davet Gönder
              </button>
            </form>
          </div>
        </div>
      )}

      {/* DÜZENLEME MODALI */}
      {duzenlemeModu && (
         <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-40 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-xl w-full p-8 shadow-2xl relative mt-10 max-h-[90vh] overflow-y-auto">
            <button onClick={() => setDuzenlemeModu(false)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 font-bold bg-gray-100 w-8 h-8 rounded-full flex items-center justify-center">&times;</button>
            <h3 className="text-xl font-bold text-gray-800 mb-6">İlanı Düzenle</h3>
            <form onSubmit={ilanGuncelleKaydet} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">İlan Başlığı <span className="text-gray-400 normal-case">(Değiştirilemez)</span></label>
                <input type="text" value={editBaslik} readOnly className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm bg-gray-100 text-gray-500 cursor-not-allowed" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Departman</label>
                  <input type="text" value={editDepartman} onChange={(e) => setEditDepartman(e.target.value)} className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm bg-white" required />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Sektör</label>
                  <input type="text" value={editSektor} onChange={(e) => setEditSektor(e.target.value)} className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm bg-white" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Lokasyon</label>
                  <input type="text" value={editLokasyon} onChange={(e) => setEditLokasyon(e.target.value)} className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm bg-white" required />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Limit (Kişi)</label>
                  <input type="number" min="1" value={editLimit} onChange={(e) => setEditLimit(e.target.value)} className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm bg-white" required />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Son Tarih</label>
                  <input type="date" value={editSonTarih} onChange={(e) => setEditSonTarih(e.target.value)} className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm bg-white" required />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">İlan Görseli Linki (URL)</label>
                <input type="url" placeholder="https://..." value={editResim} onChange={(e) => setEditResim(e.target.value)} className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm bg-white" />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Çalışma Türü</label>
                    <input type="text" value={editCalismaTuru} onChange={(e) => setEditCalismaTuru(e.target.value)} className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm bg-white" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Deneyim Seviyesi</label>
                    <input type="text" value={editDeneyimSeviyesi} onChange={(e) => setEditDeneyimSeviyesi(e.target.value)} className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm bg-white" />
                  </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Sorumluluklar</label>
                <textarea value={editSorumluluklar} onChange={(e) => setEditSorumluluklar(e.target.value)} className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm bg-white h-20 resize-y" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Gereksinimler</label>
                <textarea value={editGereksinimler} onChange={(e) => setEditGereksinimler(e.target.value)} className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm bg-white h-20 resize-y" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Ayrıcalıklar (Yan Haklar)</label>
                <textarea value={editAyricaliklar} onChange={(e) => setEditAyricaliklar(e.target.value)} className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm bg-white h-20 resize-y" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">İlan Açıklaması / Detay (Zengin İçerik)</label>
                <div className="bg-white text-gray-900 rounded-xl mb-6">
                  <textarea 
                    value={editAciklama} 
                    onChange={(e) => setEditAciklama(e.target.value)} 
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm bg-gray-50 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 h-32 resize-y transition-colors"
                  />
                </div>
              </div>
              <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl text-sm transition-colors shadow-sm mt-4">Değişiklikleri Kaydet</button>
            </form>
          </div>
        </div>
      )}

      {/* 🤖 YAPAY ZEKA DEĞERLENDİRME MODALI */}
      {aiModalAcik && (
        <AiRaporModal
          aiSonuc={aiSonuc}
          aiYukleniyor={aiYukleniyor}
          adSoyad={aiBasvuru?.adSoyad}
          onClose={aiAnalizKapat}
        />
      )}

      {/* --- YENİ SIDEBAR YAPISI --- */}
      <aside className="w-64 bg-gray-900 text-white flex flex-col shadow-xl z-10 flex-shrink-0">
        <div className="p-6 border-b border-gray-800 flex items-center justify-center">
            <h1 className="text-2xl font-black text-white tracking-tight">AdminPanel</h1>
        </div>
        
        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
            <p className="px-2 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Yönetim Menüsü</p>
            
            <button 
                onClick={() => setAktifSekme('basvurular')} 
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${aktifSekme === 'basvurular' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30' : 'text-gray-300 hover:bg-gray-800 hover:text-white'}`}
            >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
                Başvuru Yönetimi
            </button>
            
            <button 
                onClick={() => setAktifSekme('ilanYonetimi')} 
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${aktifSekme === 'ilanYonetimi' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30' : 'text-gray-300 hover:bg-gray-800 hover:text-white'}`}
            >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
                İlan Yönetimi
            </button>
            
            <button 
                onClick={() => setAktifSekme('yeniIlan')} 
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${aktifSekme === 'yeniIlan' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30' : 'text-gray-300 hover:bg-gray-800 hover:text-white'}`}
            >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path></svg>
                Yeni İlan Aç
            </button>

            <button 
                onClick={() => setAktifSekme('profil')} 
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${aktifSekme === 'profil' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30' : 'text-gray-300 hover:bg-gray-800 hover:text-white'}`}
            >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
                Profilim
            </button>
        </nav>
        
        <div className="p-4 border-t border-gray-800">
            <button 
                onClick={cikisYap} 
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gray-800 text-gray-300 hover:bg-red-500 hover:text-white text-sm font-semibold transition-all duration-200"
            >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
                Güvenli Çıkış
            </button>
        </div>
      </aside>

      {/* --- ANA İÇERİK ALANI --- */}
      <main className="flex-1 flex flex-col min-w-0 bg-gray-50 overflow-y-auto">
        
        {/* Üst Bilgi Alanı */}
        <header className="bg-white shadow-sm px-8 py-6 z-0 border-b border-gray-100 flex justify-between items-center sticky top-0">
            <div>
                <h2 className="text-2xl font-bold text-gray-800">
                    {aktifSekme === 'basvurular' && 'Başvuru Yönetimi'}
                    {aktifSekme === 'ilanYonetimi' && 'İlan Yönetimi'}
                    {aktifSekme === 'yeniIlan' && 'Yeni İlan Oluştur'}
                    {aktifSekme === 'profil' && 'Yönetici Profilim'}
                    {aktifSekme === 'sistemLoglari' && 'Sistem İzleme Paneli'}
                </h2>
                <p className="text-sm text-gray-500 mt-1">İşe Alım Süreçlerinizi Yönetin</p>
            </div>
            
            {/* Hızlı İstatistik Kartları vs eklenebilir. Şimdilik sadece kullanıcı profili ikonu */}
            <div className="flex items-center gap-3 bg-gray-50 px-4 py-2 rounded-full border border-gray-200 shadow-sm">
                <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold">
                    A
                </div>
                <span className="text-sm font-semibold text-gray-700">Yönetici</span>
            </div>
        </header>

        <div className="p-4 md:p-8 flex-1 flex flex-col min-h-0">
            <div className="w-full h-full flex flex-col mx-auto">
              
              {aktifSekme === 'yeniIlan' && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
                  <form onSubmit={yeniIlanKaydet} className="space-y-6">
                    <div><label className="block text-sm font-semibold text-gray-700 mb-2">İlan Başlığı</label><input type="text" value={yeniBaslik} onChange={(e) => setYeniBaslik(e.target.value)} className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm bg-gray-50 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors" required /></div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div><label className="block text-sm font-semibold text-gray-700 mb-2">Departman</label><input type="text" value={yeniDepartman} onChange={(e) => setYeniDepartman(e.target.value)} className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm bg-gray-50 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors" required /></div>
                        <div><label className="block text-sm font-semibold text-gray-700 mb-2">Sektör</label><input type="text" value={yeniSektor} onChange={(e) => setYeniSektor(e.target.value)} className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm bg-gray-50 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors" required /></div>
                        <div><label className="block text-sm font-semibold text-gray-700 mb-2">Lokasyon</label><input type="text" value={yeniLokasyon} onChange={(e) => setYeniLokasyon(e.target.value)} className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm bg-gray-50 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors" required /></div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div><label className="block text-sm font-semibold text-gray-700 mb-2">Kabul Limiti (Kişi)</label><input type="number" min="1" value={yeniLimit} onChange={(e) => setYeniLimit(e.target.value)} className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm bg-gray-50 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors" required /></div>
                      <div><label className="block text-sm font-semibold text-gray-700 mb-2">Son Başvuru Tarihi</label><input type="date" value={yeniSonTarih} onChange={(e) => setYeniSonTarih(e.target.value)} className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm bg-gray-50 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors" required /></div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div><label className="block text-sm font-semibold text-gray-700 mb-2">Çalışma Türü (Tam, Yarı, Hibrit vb.)</label><input type="text" value={yeniCalismaTuru} onChange={(e) => setYeniCalismaTuru(e.target.value)} className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm bg-gray-50 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors" /></div>
                      <div><label className="block text-sm font-semibold text-gray-700 mb-2">Deneyim Seviyesi</label><input type="text" value={yeniDeneyimSeviyesi} onChange={(e) => setYeniDeneyimSeviyesi(e.target.value)} className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm bg-gray-50 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors" /></div>
                    </div>
                    <div><label className="block text-sm font-semibold text-gray-700 mb-2">Sorumluluklar</label><textarea value={yeniSorumluluklar} onChange={(e) => setYeniSorumluluklar(e.target.value)} className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm bg-gray-50 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 h-24 resize-y transition-colors" /></div>
                    <div><label className="block text-sm font-semibold text-gray-700 mb-2">Gereksinimler</label><textarea value={yeniGereksinimler} onChange={(e) => setYeniGereksinimler(e.target.value)} className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm bg-gray-50 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 h-24 resize-y transition-colors" /></div>
                    <div><label className="block text-sm font-semibold text-gray-700 mb-2">Ayrıcalıklar (Yan Haklar)</label><textarea value={yeniAyricaliklar} onChange={(e) => setYeniAyricaliklar(e.target.value)} className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm bg-gray-50 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 h-24 resize-y transition-colors" /></div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">İlan Açıklaması / Detay (Zengin İçerik)</label>
                      <div className="bg-white text-gray-900 rounded-xl mb-6">
                        <textarea 
                          value={yeniAciklama} 
                          onChange={(e) => setYeniAciklama(e.target.value)} 
                          className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm bg-gray-50 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 h-32 resize-y transition-colors"
                        />
                      </div>
                    </div>
                    
                    <div className="pt-4 border-t border-gray-100">
                        <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-6 rounded-xl text-sm transition-colors shadow-md flex justify-center items-center gap-2">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path></svg>
                            İlanı Yayınla
                        </button>
                    </div>
                  </form>
                </div>
              )}

              {aktifSekme === 'profil' && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 max-w-2xl mx-auto">
                    <h3 className="text-xl font-bold text-gray-800 mb-6 border-b pb-4">Profil Bilgilerim</h3>
                    
                    {profilHata && (
                        <div className="mb-4 bg-red-50 text-red-600 p-3 rounded-lg text-sm font-semibold border border-red-100">{typeof profilHata === 'string' ? profilHata : "Hata"}</div>
                    )}
                    {profilMesaj && (
                        <div className="mb-4 bg-green-50 text-green-700 p-3 rounded-lg text-sm font-semibold border border-green-100">{profilMesaj}</div>
                    )}

                    <div className="space-y-4 mb-8">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700">E-posta</label>
                            <input type="text" value={profilEposta} readOnly className="mt-1 w-full px-4 py-2 bg-gray-100 border border-gray-200 rounded-xl text-gray-500 font-medium" />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-gray-700">Sicil No</label>
                            <input type="text" value={profilSicilNo} readOnly className="mt-1 w-full px-4 py-2 bg-gray-100 border border-gray-200 rounded-xl text-gray-500 font-medium" />
                        </div>
                    </div>

                    <div className="flex justify-between items-center mb-4 mt-8 border-t pt-8">
                        <h4 className="text-lg font-bold text-gray-800">Şifre Değiştir</h4>
                        <Link to="/admin-sifremi-unuttum" onClick={cikisYap} className="text-sm font-semibold text-indigo-600 hover:text-indigo-800 underline">
                            Şifremi Unuttum?
                        </Link>
                    </div>
                    <form onSubmit={sifreDegistir} className="space-y-4 mb-8 border-b pb-8">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700">Mevcut Şifre</label>
                            <input type="password" value={profilMevcutSifre} onChange={(e) => setProfilMevcutSifre(e.target.value)} required className="mt-1 w-full px-4 py-2 bg-blue-50 text-gray-800 border border-blue-200 rounded-xl focus:ring-2 focus:ring-indigo-500 transition-colors" />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-gray-700">Yeni Şifre</label>
                            <input type="password" value={profilYeniSifre} onChange={(e) => setProfilYeniSifre(e.target.value)} required className="mt-1 w-full px-4 py-2 bg-blue-50 text-gray-800 border border-blue-200 rounded-xl focus:ring-2 focus:ring-indigo-500 transition-colors" />
                        </div>
                        <button type="submit" className="w-full sm:w-auto px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-sm transition-colors">Şifreyi Güncelle</button>
                    </form>

                    <div className="bg-red-50 p-6 rounded-xl border border-red-100">
                        <h4 className="text-lg font-bold text-red-700 mb-2">Tehlikeli Bölge</h4>
                        <p className="text-sm text-red-600 mb-4">Hesabınızı sildiğinizde, yönetici erişiminiz kalıcı olarak kaldırılacaktır.</p>
                        <button type="button" onClick={profilSil} className="px-6 py-2.5 bg-red-600 text-white hover:bg-red-700 font-bold rounded-xl transition-colors shadow-sm">
                            Hesabımı Kalıcı Olarak Sil
                        </button>
                    </div>
                </div>
              )}
              
              {aktifSekme === 'ilanYonetimi' && (
                  <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden flex flex-col h-[calc(100vh-140px)]">
                    <div className="p-4 bg-gray-50 border-b border-gray-200 flex justify-between items-center shrink-0">
                      <h3 className="font-bold text-gray-700">İlanlar</h3>
                      <select 
                        value={secilenSektorFiltresiAdmin} 
                        onChange={(e) => setSecilenSektorFiltresiAdmin(e.target.value)} 
                        className="px-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-indigo-500 bg-white min-w-[200px]"
                      >
                        <option value="Tümü">Tüm Sektörler</option>
                        {[...new Set([
                            ...tumIlanlarAdmin.map(i => i.sektor).filter(Boolean)
                        ])].sort().map(sektor => (
                           <option key={sektor} value={sektor}>{sektor}</option>
                        ))}
                      </select>
                    </div>
                    <div className="overflow-x-auto flex-1">
                      <table className="w-full min-w-[800px]">
                      <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">İlan Başlığı</th>
                          <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Sektör</th>
                          <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Departman</th>
                          <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Limit</th>
                          <th className="px-4 py-3 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">İşlemler</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {tumIlanlarAdmin.length > 0 ? tumIlanlarAdmin.filter(ilan => secilenSektorFiltresiAdmin === 'Tümü' || ilan.sektor === secilenSektorFiltresiAdmin).map(ilan => (
                            <tr key={ilan.id} className="hover:bg-gray-50/50 transition-colors">
                              <td className="px-4 py-3 font-semibold text-gray-900">{ilan.baslik}</td>
                              <td className="px-4 py-3 text-gray-600">{ilan.sektor || '-'}</td>
                              <td className="px-4 py-3 text-gray-600">{ilan.departman}</td>
                              <td className="px-4 py-3 text-gray-600">
                                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                      {ilan.kabulLimiti || 2} Kişi
                                  </span>
                              </td>
                              <td className="px-4 py-3 text-right space-x-3">
                                <button onClick={() => ilanDuzenleAc(ilan)} className="text-indigo-600 hover:text-indigo-900 font-bold text-sm bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg transition-colors">Düzenle</button>
                                <button onClick={() => ilanSil(ilan.id, ilan.baslik)} className="text-red-600 hover:text-red-900 font-bold text-sm bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg transition-colors">Sil</button>
                              </td>
                            </tr>
                          )) : <tr><td colSpan="4" className="px-6 py-12 text-center text-gray-400 italic">Hiç aktif ilan bulunamadı.</td></tr>}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
              
              {aktifSekme === 'basvurular' && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden flex flex-col h-[calc(100vh-140px)]">
                  <div className="p-6 bg-white border-b border-gray-200 flex flex-col lg:flex-row justify-between items-center gap-4 flex-shrink-0">
                    <div className="w-full lg:w-1/3 relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
                      </div>
                      <input type="text" placeholder="Aday adı veya e-posta ile ara..." value={aramaMetni} onChange={(e) => { setAramaMetni(e.target.value); setAktifSayfa(1); }} className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl text-sm bg-gray-50 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors" />
                    </div>
                    <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto justify-end items-center">
                      <select value={secilenPozisyonFiltresi} onChange={(e) => { setSecilenPozisyonFiltresi(e.target.value); setAktifSayfa(1); }} className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-gray-50 border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors">
                        <option value="Tümü">Tüm Pozisyonlar</option>
                        {tumIlanlarAdmin.map(ilan => (
                          <option key={ilan.id} value={ilan.baslik}>{ilan.baslik}</option>
                        ))}
                      </select>

                      <div className="relative group z-50">
                          <button className="flex items-center gap-2 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200 font-bold py-2.5 px-4 rounded-xl text-sm shadow-sm transition-colors">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"></path></svg>
                            Gelişmiş Filtreler
                          </button>
                          
                          <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-gray-200 p-5 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-50 transform origin-top-right group-hover:scale-100 scale-95">
                              <div className="mb-5">
                                  <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wide">Durum</label>
                                  <div className="flex flex-wrap gap-2">
                                    {['Tümü', 'Beklemede', 'Onaylandı', 'Reddedildi', 'Mülakat Bekliyor', 'Mülakat Sonuçlandı'].map((durum) => (
                                      <button 
                                        key={durum} 
                                        onClick={() => { setSecilenDurumFiltresi(durum); setAktifSayfa(1); }} 
                                        className={"px-3 py-1.5 rounded-lg text-xs font-bold transition-all " + (secilenDurumFiltresi === durum ? "bg-indigo-600 text-white shadow-md" : "bg-gray-100 text-gray-600 hover:bg-gray-200")}
                                       >
                                        {durum}
                                      </button>
                                    ))}
                                  </div>
                              </div>
                              <hr className="my-4 border-gray-100" />
                              <div className="mb-5">
                                  <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wide">MİNİMUM CV SKORU</label>
                                  <input type="number" min="0" max="100" value={minimumPuan} onChange={(e) => { setMinimumPuan(e.target.value); setAktifSayfa(1); }} className="w-full text-sm border border-gray-300 rounded-lg px-3 py-2.5 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all" placeholder="Örn: 80" />
                              </div>
                              <hr className="my-4 border-gray-100" />
                              <div>
                                  <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wide">YAPAY ZEKA EŞLEŞTİRME</label>
                                  <button onClick={() => setReferansModalAcik(true)} className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-bold py-2.5 px-4 rounded-xl shadow-md text-sm transition-all transform hover:scale-[1.02]">
                                      <span>🌟</span>
                                      <span>Yıldız Profil Klonla</span>
                                  </button>
                              </div>
                          </div>
                      </div>

                      <button onClick={exceleAktar} className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-4 rounded-xl text-sm flex items-center gap-2 shadow-sm transition-colors">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                        Excel
                      </button>
                    </div>
                  </div>
                  
                  <div className="overflow-x-auto flex-1 pb-32">
                    <table className="w-full min-w-[1100px]">
                      <thead className="bg-gray-50 border-b border-gray-200 sticky top-0 z-10">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Ad Soyad</th>
                          <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Pozisyon</th>
                          <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">E-Posta</th>
                          <th className="px-4 py-3 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">Durum</th>
                          <th className="px-4 py-3 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">CV Ön Eleme</th>
                          <th className="px-4 py-3 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">AI Mülakat</th>
                          <th className="px-4 py-3 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">İşlemler</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 bg-white">
                        {mevcutBasvurular.length > 0 ? (
                          mevcutBasvurular.map((basvuru) => {
                            const ilan = tumIlanlarAdmin.find(i => i.id === basvuru.ilanId);
                            const durumLower = basvuru.durum ? basvuru.durum.trim().toLowerCase() : 'beklemede';
                            let durumGosterim = basvuru.durum || "Beklemede";
                            if (basvuru.aiDurum === 'Tamamlandı') durumGosterim = "Mülakat Sonuçlandı";
                            else if (durumLower.includes("onayland")) durumGosterim = "Onaylandı";
                            else if (durumLower.includes("reddedildi")) durumGosterim = "Reddedildi";
                            else if (durumLower.includes("mülakat") || durumLower.includes("mulakat")) durumGosterim = "Mülakat Bekliyor";
                            else if (durumLower.includes("bekle") || durumLower.includes("bekli")) durumGosterim = "Beklemede";
                            
                            let durumRenk = "bg-yellow-100 text-yellow-800 border-yellow-200";
                            if (durumGosterim === "Mülakat Sonuçlandı") durumRenk = "bg-purple-100 text-purple-800 border-purple-200";
                            else if (durumGosterim === "Onaylandı") durumRenk = "bg-green-100 text-green-800 border-green-200";
                            else if (durumGosterim === "Reddedildi") durumRenk = "bg-red-100 text-red-800 border-red-200";
                            else if (durumGosterim === "Mülakat Bekliyor") durumRenk = "bg-blue-100 text-blue-800 border-blue-200";
                            
                            return (
                              <tr key={basvuru.id} className="hover:bg-indigo-50/30 transition-colors">
                                <td className="px-4 py-3 whitespace-nowrap">
                                    <div className="flex items-center">
                                        <div className="h-10 w-10 flex-shrink-0 rounded-full bg-gradient-to-tr from-indigo-100 to-purple-100 flex items-center justify-center text-indigo-700 font-black text-xl shadow-inner border border-indigo-200">
                                            {basvuru.adSoyad ? basvuru.adSoyad.trim().charAt(0).toUpperCase() : '?'}
                                        </div>
                                        <div className="ml-4">
                                            <div className="text-sm font-bold text-gray-900">{basvuru.adSoyad}</div>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-4 py-3 whitespace-nowrap">
                                    <div className="text-sm text-gray-900 font-medium">{ilan ? ilan.baslik : "Pozisyon Bilgisi"}</div>
                                </td>
                                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">
                                    {basvuru.eposta}
                                </td>
                                <td className="px-4 py-3 whitespace-nowrap text-center">
                                  <span className={"px-3 py-1 inline-flex text-xs font-bold rounded-full border " + durumRenk}>{durumGosterim}</span>
                                </td>
                                <td className="px-4 py-3 whitespace-nowrap text-center">
                                    {basvuru.cvPuan != null || basvuru.aiOnElemeUygunMu != null ? ( 
                                        <div className="flex flex-col items-center justify-center">
                                            {basvuru.cvPuan != null && (
                                                <span className={"text-sm font-black " + (basvuru.cvPuan >= 80 ? "text-green-600" : basvuru.cvPuan >= 50 ? "text-orange-500" : "text-red-600")}>{basvuru.cvPuan} Puan</span>
                                            )}
                                            {basvuru.aiOnElemeUygunMu === true ? (
                                                <span className="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-bold uppercase tracking-wide mt-1">Uygun</span>
                                            ) : basvuru.aiOnElemeUygunMu === false ? (
                                                <span className="text-[10px] bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-bold uppercase tracking-wide mt-1">Uygun Değil</span>
                                            ) : (
                                                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wide mt-1">Değerlendirildi</span>
                                            )}
                                            {basvuru.aiOnElemeRaporu && (
                                                <button onClick={() => alert("CV Ön Eleme Raporu:\n\n" + basvuru.aiOnElemeRaporu)} className="mt-1 text-[10px] text-indigo-600 hover:text-indigo-800 underline flex items-center gap-1 font-semibold">
                                                    <span>📄</span> Raporu Gör
                                                </button>
                                            )}
                                        </div> 
                                    ) : <span className="text-gray-400 font-bold">-</span>}
                                </td>
                                <td className="px-4 py-3 whitespace-nowrap text-center">
                                    {basvuru.aiDurum === 'Tamamlandı' ? (
                                      <div className="flex flex-col items-center justify-center">
                                        <span className="px-2.5 py-1 inline-flex text-xs font-bold rounded-md bg-indigo-100 text-indigo-800 cursor-pointer hover:bg-indigo-200 transition-colors" onClick={() => aiAnalizGosterVeyaYap && aiAnalizGosterVeyaYap(basvuru)}>Skor: {basvuru.aiPuan}/100</span>
                                        <div className="text-[10px] text-gray-500 mt-1 font-semibold">Tamamlandı</div>
                                      </div>
                                    ) : basvuru.aiDurum === 'Atandı' ? (
                                      <span className="px-2.5 py-1 inline-flex text-xs font-bold rounded-md bg-yellow-100 text-yellow-800 cursor-pointer hover:bg-yellow-200 transition-colors" onClick={() => aiAnalizGosterVeyaYap && aiAnalizGosterVeyaYap(basvuru)}>Bekliyor</span>
                                    ) : (
                                      <button onClick={() => aiAnalizGosterVeyaYap && aiAnalizGosterVeyaYap(basvuru)} className="text-[11px] font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg transition-colors border border-indigo-100 flex items-center gap-1 mx-auto">
                                        <span>✨</span> AI Ata
                                      </button>
                                    )}
                                </td>
                                <td className="px-4 py-3 whitespace-nowrap text-right">
                                    <div className="relative dropdown-container inline-block text-left">
                                        <button 
                                            onClick={() => setAcikMenuId(acikMenuId === basvuru.id ? null : basvuru.id)} 
                                            className="text-gray-400 hover:text-indigo-600 p-2 rounded-full hover:bg-indigo-50 transition-colors">
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"></path></svg>
                                        </button>
                                        {acikMenuId === basvuru.id && (
                                            <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-50">
                                                <button onClick={() => { aiOnElemeYap(basvuru); setAcikMenuId(null); }} className="w-full text-left px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-indigo-50 hover:text-indigo-700 flex items-center gap-2">
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path></svg>
                                                    CV Ön Eleme
                                                </button>
                                                <button onClick={() => { setIslemYapilanBasvuru(basvuru); setMulakatModalAcik(true); setAcikMenuId(null); }} className="w-full text-left px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-indigo-50 hover:text-indigo-700 flex items-center gap-2">
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                                                    Mülakat Ata
                                                </button>
                                                {basvuru.aiDurum === 'Tamamlandı' ? (
                                                    <button onClick={() => { aiAnalizGosterVeyaYap(basvuru); setAcikMenuId(null); }} className="w-full text-left px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-indigo-50 hover:text-indigo-700 flex items-center gap-2">
                                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                                                        Mülakat Raporunu Gör
                                                    </button>
                                                ) : (
                                                    <button onClick={() => { aiAnalizGosterVeyaYap(basvuru); setAcikMenuId(null); }} className="w-full text-left px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-indigo-50 hover:text-indigo-700 flex items-center gap-2">
                                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                                                        AI Mülakat Ata
                                                    </button>
                                                )}
                                                <div className="border-t border-gray-100 my-1"></div>
                                                <button onClick={() => { if(window.confirm(basvuru.adSoyad + " adlı adayın başvurusunu onaylamak istediğinize emin misiniz?")) durumGuncelle(basvuru.id, 'Onaylandı'); setAcikMenuId(null); }} className="w-full text-left px-4 py-2 text-sm font-semibold text-green-700 hover:bg-green-50 flex items-center gap-2">
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                                                    Onayla
                                                </button>
                                                <button onClick={() => { reddediyoSor(basvuru.id, basvuru.adSoyad); setAcikMenuId(null); }} className="w-full text-left px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 flex items-center gap-2">
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                                                    Reddet
                                                </button>
                                                <div className="border-t border-gray-100 my-1"></div>
                                                <button onClick={() => { setNotAday(basvuru); setNotModalAcik(true); setAcikMenuId(null); }} className="w-full text-left px-4 py-2 text-sm font-semibold text-yellow-700 hover:bg-yellow-50 flex items-center gap-2">
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z"></path></svg>
                                                    Yönetici Yorumu Ekle
                                                </button>
                                                <button onClick={() => { basvuruSil(basvuru.id); setAcikMenuId(null); }} className="w-full text-left px-4 py-2 text-sm font-semibold text-gray-500 hover:text-red-700 hover:bg-red-50 flex items-center gap-2">
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                                                    Başvuruyu Sil
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </td>
                              </tr>
                            );
                          })
                        ) : (
                          <tr><td colSpan="7" className="px-6 py-12 text-center text-gray-400 italic font-medium">Bu kriterlere uygun başvuru bulunamadı.</td></tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                  {toplamSayfaSayisi > 1 && (
                    <div className="p-4 bg-white border-t border-gray-200 flex justify-between items-center flex-shrink-0">
                      <span className="text-xs font-medium text-gray-500">
                        Toplam <strong className="text-gray-900">{filtrelenmisBasvurular.length}</strong> kayıttan <strong className="text-gray-900">{ilkIndex + 1}-{Math.min(sonIndex, filtrelenmisBasvurular.length)}</strong> arası gösteriliyor.
                      </span>
                      <div className="flex gap-1.5">
                        <button onClick={() => setAktifSayfa(p => Math.max(p - 1, 1))} disabled={aktifSayfa === 1} className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-xs font-bold text-gray-600 hover:bg-gray-50 disabled:opacity-40 transition-colors">Önceki</button>
                        {[...Array(toplamSayfaSayisi)].map((_, i) => (
                          <button key={i} onClick={() => setAktifSayfa(i + 1)} className={`px-3 py-1.5 rounded-lg border text-xs font-bold transition-colors ${aktifSayfa === i + 1 ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'}`}>{i + 1}</button>
                        ))}
                        <button onClick={() => setAktifSayfa(p => Math.min(p + 1, toplamSayfaSayisi))} disabled={aktifSayfa === toplamSayfaSayisi} className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-xs font-bold text-gray-600 hover:bg-gray-50 disabled:opacity-40 transition-colors">Sonraki</button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
        </div>
        {secilenAdayDetay && <AdayDetayDrawer secilenAdayDetay={secilenAdayDetay} setSecilenAdayDetay={setSecilenAdayDetay} />}
          {referansModalAcik && <ReferansCvModal isOpen={referansModalAcik} onClose={() => setReferansModalAcik(false)} ilanlar={tumIlanlarAdmin} onEslestirmeTamamlandi={() => { adminVerileriYukle(); }} />}
          {notModalAcik && notAday && (
        <YoneticiNotlariModal isOpen={notModalAcik} onClose={() => setNotModalAcik(false)} adayId={notAday.id} adayAdSoyad={notAday.adSoyad} />
      )}
      </main>
    </div>
  );
};

export default BasvuruYonetimi;

