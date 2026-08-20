import React, { useState, useEffect } from 'react';
import api from '../api';
import html2pdf from 'html2pdf.js';

const CvBuilder = ({ isOpen, onClose, adayId, onSave }) => {
  const [cvData, setCvData] = useState({
    kisisel: { adSoyad: '', dogumTarihi: '', cinsiyet: '', medeniDurum: '', askerlik: '', ehliyet: '', ozet: '' },
    iletisim: { email: '', telefon: '', adres: '', sehir: '', linkedIn: '', github: '' },
    egitim: [],
    deneyim: [],
    sertifikalar: [],
    yetenekler: '',
    diller: [],
    projeler: [],
    referanslar: []
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [aktifSekme, setAktifSekme] = useState('kisisel');

  useEffect(() => {
    if (isOpen) {
      const fetchCv = async () => {
        try {
          const token = localStorage.getItem('adayToken');
          const response = await api.get('/AdayAuth/profil', {
            headers: { Authorization: 'Bearer ' + token }
          });
          if (response.data.cvJson) {
            const parsed = JSON.parse(response.data.cvJson);
            setCvData(prev => ({
              ...prev,
              ...parsed,
              kisisel: { ...prev.kisisel, ...(parsed.kisisel || {}), adSoyad: parsed.kisisel?.adSoyad || response.data.adSoyad || '' },
              iletisim: { ...prev.iletisim, ...(parsed.iletisim || {}), email: parsed.iletisim?.email || response.data.email || '', telefon: parsed.iletisim?.telefon || response.data.telefon || '' },
              egitim: parsed.egitim || [],
              deneyim: parsed.deneyim || [],
              sertifikalar: parsed.sertifikalar || [],
              diller: parsed.diller || [],
              projeler: parsed.projeler || [],
              referanslar: parsed.referanslar || [],
              yetenekler: parsed.yetenekler || ''
            }));
          } else {
            setCvData(prev => ({
              ...prev,
              kisisel: { ...prev.kisisel, adSoyad: response.data.adSoyad || '' },
              iletisim: { ...prev.iletisim, email: response.data.email || '', telefon: response.data.telefon || '' }
            }));
          }
        } catch (err) {
          console.error("CV verisi alınamadı", err);
        }
      };
      fetchCv();
    }
  }, [isOpen]);

  // Generic handlers
  const handleFieldChange = (section, field, value) => {
    setCvData(prev => ({ ...prev, [section]: { ...prev[section], [field]: value } }));
  };

  const handleArrayAdd = (section, template) => {
    setCvData(prev => ({ ...prev, [section]: [...(prev[section] || []), template] }));
  };

  const handleArrayChange = (section, index, field, value) => {
    setCvData(prev => {
      const arr = [...prev[section]];
      arr[index] = { ...arr[index], [field]: value };
      return { ...prev, [section]: arr };
    });
  };

  const handleArrayRemove = (section, index) => {
    setCvData(prev => ({ ...prev, [section]: prev[section].filter((_, i) => i !== index) }));
  };

  const handleSave = async () => {
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const token = localStorage.getItem('adayToken');
      await api.put('/AdayAuth/profil/cv', {
        cvJson: JSON.stringify(cvData)
      }, {
        headers: { Authorization: 'Bearer ' + token }
      });
      setSuccess('CV Taslağı başarıyla kaydedildi!');
      // We don't call onSave() here anymore, so the modal stays open 
      // and they can continue editing or generate PDF.
    } catch (err) {
      setError('CV Taslağı kaydedilirken bir hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateAndUploadPdf = async () => {
    setLoading(true);
    setError('');
    setSuccess('');
    
    try {
      const token = localStorage.getItem('adayToken') || localStorage.getItem('adminToken');
      
      // Save draft first
      await api.put('/AdayAuth/profil/cv', {
        cvJson: JSON.stringify(cvData)
      }, {
        headers: { Authorization: 'Bearer ' + token }
      });

      // Generate PDF
      const element = document.getElementById('cv-template-to-pdf');
      const opt = {
        margin: 10,
        filename: `${cvData.kisisel.adSoyad || 'Aday'}_CV.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
      };

      const pdfBlob = await html2pdf().set(opt).from(element).output('blob');
      
      // Upload PDF
      const formData = new FormData();
      formData.append('dosya', pdfBlob, `${cvData.kisisel.adSoyad || 'Aday'}_CV.pdf`);

      const uploadResponse = await fetch('https://localhost:7198/api/AdayCv/yukle', {
        method: 'POST',
        headers: {
          'Authorization': 'Bearer ' + token
        },
        body: formData
      });

      if (uploadResponse.ok) {
        setSuccess('CV başarıyla oluşturuldu ve yüklendi!');
        if (onSave) onSave();
      } else {
        const errData = await uploadResponse.json().catch(() => ({}));
        setError(errData.message || errData.title || 'CV yüklenirken bir hata oluştu.');
      }
    } catch (err) {
      console.error(err);
      setError('İşlem sırasında bir hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const sekmeler = [
    { key: 'kisisel', label: 'Kişisel', icon: '👤' },
    { key: 'iletisim', label: 'İletişim', icon: '📞' },
    { key: 'egitim', label: 'Eğitim', icon: '🎓' },
    { key: 'deneyim', label: 'Deneyim', icon: '💼' },
    { key: 'sertifikalar', label: 'Sertifikalar', icon: '📜' },
    { key: 'yetenekler', label: 'Yetenekler', icon: '⚡' },
    { key: 'diller', label: 'Diller', icon: '🌍' },
    { key: 'projeler', label: 'Projeler', icon: '🚀' },
    { key: 'referanslar', label: 'Referanslar', icon: '🤝' },
  ];

  const inputClass = "w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 placeholder-gray-500 transition-colors";
  const labelClass = "block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5";

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
      <div className="bg-gray-900 rounded-2xl shadow-2xl w-full max-w-5xl max-h-[92vh] flex flex-col border border-gray-800">
        
        {/* Header */}
        <div className="px-6 py-5 border-b border-gray-800 flex justify-between items-center shrink-0">
          <div>
            <h2 className="text-2xl font-black text-white flex items-center gap-3">
              <span className="w-10 h-10 bg-gradient-to-tr from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center text-lg">📄</span>
              CV Oluşturucu
            </h2>
            <p className="text-gray-500 text-sm mt-1">Profesyonel CV'nizi adım adım oluşturun</p>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-white hover:bg-gray-800 rounded-lg p-2 transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="px-6 py-3 border-b border-gray-800 shrink-0 overflow-x-auto">
          <div className="flex space-x-1 min-w-max">
            {sekmeler.map(s => (
              <button
                key={s.key}
                onClick={() => setAktifSekme(s.key)}
                className={`px-4 py-2 rounded-lg text-sm font-bold transition-all whitespace-nowrap ${
                  aktifSekme === s.key
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                    : 'text-gray-400 hover:text-white hover:bg-gray-800'
                }`}
              >
                <span className="mr-1.5">{s.icon}</span>{s.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {error && <div className="bg-red-900/30 text-red-300 p-3 rounded-lg text-sm border border-red-800 mb-4">{error}</div>}
          {success && <div className="bg-green-900/30 text-green-300 p-3 rounded-lg text-sm border border-green-800 mb-4">{success}</div>}

          {/* KİŞİSEL BİLGİLER */}
          {aktifSekme === 'kisisel' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className={labelClass}>Ad Soyad *</label>
                  <input type="text" value={cvData.kisisel.adSoyad} onChange={e => handleFieldChange('kisisel', 'adSoyad', e.target.value)} placeholder="Adınız ve Soyadınız" className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Doğum Tarihi</label>
                  <input type="date" value={cvData.kisisel.dogumTarihi} onChange={e => handleFieldChange('kisisel', 'dogumTarihi', e.target.value)} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Cinsiyet</label>
                  <select value={cvData.kisisel.cinsiyet} onChange={e => handleFieldChange('kisisel', 'cinsiyet', e.target.value)} className={inputClass}>
                    <option value="">Seçiniz</option>
                    <option value="Erkek">Erkek</option>
                    <option value="Kadın">Kadın</option>
                    <option value="Belirtmek İstemiyorum">Belirtmek İstemiyorum</option>
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Medeni Durum</label>
                  <select value={cvData.kisisel.medeniDurum} onChange={e => handleFieldChange('kisisel', 'medeniDurum', e.target.value)} className={inputClass}>
                    <option value="">Seçiniz</option>
                    <option value="Bekar">Bekar</option>
                    <option value="Evli">Evli</option>
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Askerlik Durumu</label>
                  <select value={cvData.kisisel.askerlik} onChange={e => handleFieldChange('kisisel', 'askerlik', e.target.value)} className={inputClass}>
                    <option value="">Seçiniz</option>
                    <option value="Yapıldı">Yapıldı</option>
                    <option value="Tecilli">Tecilli</option>
                    <option value="Muaf">Muaf</option>
                    <option value="Yapılmadı">Yapılmadı</option>
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Ehliyet</label>
                  <select value={cvData.kisisel.ehliyet} onChange={e => handleFieldChange('kisisel', 'ehliyet', e.target.value)} className={inputClass}>
                    <option value="">Seçiniz</option>
                    <option value="B Sınıfı">B Sınıfı</option>
                    <option value="A Sınıfı">A Sınıfı</option>
                    <option value="C Sınıfı">C Sınıfı</option>
                    <option value="Yok">Yok</option>
                  </select>
                </div>
              </div>
              <div>
                <label className={labelClass}>Kariyer Özeti</label>
                <textarea value={cvData.kisisel.ozet} onChange={e => handleFieldChange('kisisel', 'ozet', e.target.value)} placeholder="Kendinizi kısaca tanıtın, kariyer hedefleriniz, güçlü yönleriniz..." rows="4" className={inputClass + " resize-none"} />
              </div>
            </div>
          )}

          {/* İLETİŞİM */}
          {aktifSekme === 'iletisim' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className={labelClass}>E-Posta *</label>
                <input type="email" value={cvData.iletisim.email} onChange={e => handleFieldChange('iletisim', 'email', e.target.value)} placeholder="ornek@email.com" className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Telefon *</label>
                <input type="tel" value={cvData.iletisim.telefon} onChange={e => handleFieldChange('iletisim', 'telefon', e.target.value)} placeholder="05XX XXX XX XX" className={inputClass} />
              </div>
              <div className="md:col-span-2">
                <label className={labelClass}>Adres</label>
                <input type="text" value={cvData.iletisim.adres} onChange={e => handleFieldChange('iletisim', 'adres', e.target.value)} placeholder="Mahalle, Cadde, No..." className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Şehir</label>
                <input type="text" value={cvData.iletisim.sehir} onChange={e => handleFieldChange('iletisim', 'sehir', e.target.value)} placeholder="İstanbul" className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>LinkedIn</label>
                <input type="url" value={cvData.iletisim.linkedIn} onChange={e => handleFieldChange('iletisim', 'linkedIn', e.target.value)} placeholder="linkedin.com/in/kullaniciadi" className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>GitHub / Portfolyo</label>
                <input type="url" value={cvData.iletisim.github} onChange={e => handleFieldChange('iletisim', 'github', e.target.value)} placeholder="github.com/kullaniciadi" className={inputClass} />
              </div>
            </div>
          )}

          {/* EĞİTİM */}
          {aktifSekme === 'egitim' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <p className="text-gray-400 text-sm">Eğitim geçmişinizi ekleyin (en güncel önce)</p>
                <button onClick={() => handleArrayAdd('egitim', { okul: '', bolum: '', derece: '', baslangic: '', bitis: '', not: '' })} className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-bold transition-colors">+ Eğitim Ekle</button>
              </div>
              {cvData.egitim.length === 0 ? (
                <div className="text-center py-12 text-gray-600"><p className="text-lg">🎓</p><p className="mt-2">Henüz eğitim bilgisi eklenmedi</p></div>
              ) : (
                cvData.egitim.map((egt, i) => (
                  <div key={i} className="bg-gray-800 border border-gray-700 rounded-xl p-5 relative group">
                    <button onClick={() => handleArrayRemove('egitim', i)} className="absolute top-3 right-3 text-gray-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity" title="Sil">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                    </button>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div><label className={labelClass}>Okul / Üniversite</label><input type="text" value={egt.okul} onChange={e => handleArrayChange('egitim', i, 'okul', e.target.value)} placeholder="Marmara Üniversitesi" className={inputClass} /></div>
                      <div><label className={labelClass}>Bölüm</label><input type="text" value={egt.bolum} onChange={e => handleArrayChange('egitim', i, 'bolum', e.target.value)} placeholder="Bilgisayar Mühendisliği" className={inputClass} /></div>
                      <div><label className={labelClass}>Derece</label>
                        <select value={egt.derece} onChange={e => handleArrayChange('egitim', i, 'derece', e.target.value)} className={inputClass}>
                          <option value="">Seçiniz</option><option value="Lise">Lise</option><option value="Ön Lisans">Ön Lisans</option><option value="Lisans">Lisans</option><option value="Yüksek Lisans">Yüksek Lisans</option><option value="Doktora">Doktora</option>
                        </select>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div><label className={labelClass}>Başlangıç</label><input type="text" value={egt.baslangic} onChange={e => handleArrayChange('egitim', i, 'baslangic', e.target.value)} placeholder="2019" className={inputClass} /></div>
                        <div><label className={labelClass}>Bitiş</label><input type="text" value={egt.bitis} onChange={e => handleArrayChange('egitim', i, 'bitis', e.target.value)} placeholder="2023 veya Devam" className={inputClass} /></div>
                      </div>
                      <div className="md:col-span-2"><label className={labelClass}>GNO / Not</label><input type="text" value={egt.not || ''} onChange={e => handleArrayChange('egitim', i, 'not', e.target.value)} placeholder="3.45 / 4.00" className={inputClass} /></div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* İŞ DENEYİMİ */}
          {aktifSekme === 'deneyim' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <p className="text-gray-400 text-sm">İş deneyimlerinizi ekleyin (en güncel önce)</p>
                <button onClick={() => handleArrayAdd('deneyim', { sirket: '', pozisyon: '', baslangic: '', bitis: '', aciklama: '' })} className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-bold transition-colors">+ Deneyim Ekle</button>
              </div>
              {cvData.deneyim.length === 0 ? (
                <div className="text-center py-12 text-gray-600"><p className="text-lg">💼</p><p className="mt-2">Henüz iş deneyimi eklenmedi</p></div>
              ) : (
                cvData.deneyim.map((den, i) => (
                  <div key={i} className="bg-gray-800 border border-gray-700 rounded-xl p-5 relative group">
                    <button onClick={() => handleArrayRemove('deneyim', i)} className="absolute top-3 right-3 text-gray-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity" title="Sil">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                    </button>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div><label className={labelClass}>Şirket</label><input type="text" value={den.sirket} onChange={e => handleArrayChange('deneyim', i, 'sirket', e.target.value)} placeholder="ABC Teknoloji A.Ş." className={inputClass} /></div>
                      <div><label className={labelClass}>Pozisyon</label><input type="text" value={den.pozisyon} onChange={e => handleArrayChange('deneyim', i, 'pozisyon', e.target.value)} placeholder="Yazılım Geliştirici" className={inputClass} /></div>
                      <div className="grid grid-cols-2 gap-3">
                        <div><label className={labelClass}>Başlangıç</label><input type="text" value={den.baslangic} onChange={e => handleArrayChange('deneyim', i, 'baslangic', e.target.value)} placeholder="Ocak 2022" className={inputClass} /></div>
                        <div><label className={labelClass}>Bitiş</label><input type="text" value={den.bitis} onChange={e => handleArrayChange('deneyim', i, 'bitis', e.target.value)} placeholder="Halen veya Aralık 2023" className={inputClass} /></div>
                      </div>
                      <div className="md:col-span-2"><label className={labelClass}>Görev Tanımı</label><textarea value={den.aciklama || ''} onChange={e => handleArrayChange('deneyim', i, 'aciklama', e.target.value)} placeholder="Bu pozisyondaki sorumluluklar ve başarılarınız..." rows="3" className={inputClass + " resize-none"} /></div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* SERTİFİKALAR */}
          {aktifSekme === 'sertifikalar' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <p className="text-gray-400 text-sm">Aldığınız sertifika ve kursları ekleyin</p>
                <button onClick={() => handleArrayAdd('sertifikalar', { ad: '', kurum: '', tarih: '', url: '' })} className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-bold transition-colors">+ Sertifika Ekle</button>
              </div>
              {cvData.sertifikalar.length === 0 ? (
                <div className="text-center py-12 text-gray-600"><p className="text-lg">📜</p><p className="mt-2">Henüz sertifika eklenmedi</p></div>
              ) : (
                cvData.sertifikalar.map((sert, i) => (
                  <div key={i} className="bg-gray-800 border border-gray-700 rounded-xl p-5 relative group">
                    <button onClick={() => handleArrayRemove('sertifikalar', i)} className="absolute top-3 right-3 text-gray-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity" title="Sil">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                    </button>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div><label className={labelClass}>Sertifika Adı</label><input type="text" value={sert.ad} onChange={e => handleArrayChange('sertifikalar', i, 'ad', e.target.value)} placeholder="AWS Solutions Architect" className={inputClass} /></div>
                      <div><label className={labelClass}>Veren Kurum</label><input type="text" value={sert.kurum} onChange={e => handleArrayChange('sertifikalar', i, 'kurum', e.target.value)} placeholder="Amazon Web Services" className={inputClass} /></div>
                      <div><label className={labelClass}>Alınma Tarihi</label><input type="text" value={sert.tarih} onChange={e => handleArrayChange('sertifikalar', i, 'tarih', e.target.value)} placeholder="Mart 2023" className={inputClass} /></div>
                      <div><label className={labelClass}>Doğrulama Linki (Opsiyonel)</label><input type="url" value={sert.url || ''} onChange={e => handleArrayChange('sertifikalar', i, 'url', e.target.value)} placeholder="https://..." className={inputClass} /></div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* YETENEKLER */}
          {aktifSekme === 'yetenekler' && (
            <div className="space-y-5">
              <p className="text-gray-400 text-sm">Teknik ve kişisel yeteneklerinizi yazın</p>
              <div>
                <label className={labelClass}>Teknik Yetenekler</label>
                <textarea value={cvData.yetenekler} onChange={e => setCvData(prev => ({ ...prev, yetenekler: e.target.value }))} placeholder="React, Node.js, Python, SQL, Docker, Git, AWS, Figma..." rows="4" className={inputClass + " resize-none"} />
                <p className="text-gray-600 text-xs mt-1">Virgülle ayırarak yazabilirsiniz</p>
              </div>
            </div>
          )}

          {/* DİLLER */}
          {aktifSekme === 'diller' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <p className="text-gray-400 text-sm">Bildiğiniz yabancı dilleri ekleyin</p>
                <button onClick={() => handleArrayAdd('diller', { dil: '', seviye: '' })} className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-bold transition-colors">+ Dil Ekle</button>
              </div>
              {cvData.diller.length === 0 ? (
                <div className="text-center py-12 text-gray-600"><p className="text-lg">🌍</p><p className="mt-2">Henüz dil eklenmedi</p></div>
              ) : (
                cvData.diller.map((d, i) => (
                  <div key={i} className="bg-gray-800 border border-gray-700 rounded-xl p-5 relative group">
                    <button onClick={() => handleArrayRemove('diller', i)} className="absolute top-3 right-3 text-gray-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity" title="Sil">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                    </button>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div><label className={labelClass}>Dil</label><input type="text" value={d.dil} onChange={e => handleArrayChange('diller', i, 'dil', e.target.value)} placeholder="İngilizce" className={inputClass} /></div>
                      <div><label className={labelClass}>Seviye</label>
                        <select value={d.seviye} onChange={e => handleArrayChange('diller', i, 'seviye', e.target.value)} className={inputClass}>
                          <option value="">Seçiniz</option><option value="A1 - Başlangıç">A1 - Başlangıç</option><option value="A2 - Temel">A2 - Temel</option><option value="B1 - Orta Altı">B1 - Orta Altı</option><option value="B2 - Orta Üstü">B2 - Orta Üstü</option><option value="C1 - İleri">C1 - İleri</option><option value="C2 - Ana Dil Seviyesi">C2 - Ana Dil Seviyesi</option><option value="Ana Dil">Ana Dil</option>
                        </select>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* PROJELER */}
          {aktifSekme === 'projeler' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <p className="text-gray-400 text-sm">Öne çıkan projelerinizi ekleyin</p>
                <button onClick={() => handleArrayAdd('projeler', { ad: '', aciklama: '', teknolojiler: '', url: '' })} className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-bold transition-colors">+ Proje Ekle</button>
              </div>
              {cvData.projeler.length === 0 ? (
                <div className="text-center py-12 text-gray-600"><p className="text-lg">🚀</p><p className="mt-2">Henüz proje eklenmedi</p></div>
              ) : (
                cvData.projeler.map((p, i) => (
                  <div key={i} className="bg-gray-800 border border-gray-700 rounded-xl p-5 relative group">
                    <button onClick={() => handleArrayRemove('projeler', i)} className="absolute top-3 right-3 text-gray-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity" title="Sil">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                    </button>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div><label className={labelClass}>Proje Adı</label><input type="text" value={p.ad} onChange={e => handleArrayChange('projeler', i, 'ad', e.target.value)} placeholder="E-Ticaret Platformu" className={inputClass} /></div>
                      <div><label className={labelClass}>Kullanılan Teknolojiler</label><input type="text" value={p.teknolojiler} onChange={e => handleArrayChange('projeler', i, 'teknolojiler', e.target.value)} placeholder="React, .NET, PostgreSQL" className={inputClass} /></div>
                      <div className="md:col-span-2"><label className={labelClass}>Proje Açıklaması</label><textarea value={p.aciklama || ''} onChange={e => handleArrayChange('projeler', i, 'aciklama', e.target.value)} placeholder="Projenin amacı ve sizin katkınız..." rows="2" className={inputClass + " resize-none"} /></div>
                      <div className="md:col-span-2"><label className={labelClass}>Proje Linki (Opsiyonel)</label><input type="url" value={p.url || ''} onChange={e => handleArrayChange('projeler', i, 'url', e.target.value)} placeholder="https://..." className={inputClass} /></div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* REFERANSLAR */}
          {aktifSekme === 'referanslar' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <p className="text-gray-400 text-sm">Profesyonel referanslarınızı ekleyin</p>
                <button onClick={() => handleArrayAdd('referanslar', { ad: '', unvan: '', sirket: '', telefon: '', email: '' })} className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-bold transition-colors">+ Referans Ekle</button>
              </div>
              {cvData.referanslar.length === 0 ? (
                <div className="text-center py-12 text-gray-600"><p className="text-lg">🤝</p><p className="mt-2">Henüz referans eklenmedi</p></div>
              ) : (
                cvData.referanslar.map((ref_, i) => (
                  <div key={i} className="bg-gray-800 border border-gray-700 rounded-xl p-5 relative group">
                    <button onClick={() => handleArrayRemove('referanslar', i)} className="absolute top-3 right-3 text-gray-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity" title="Sil">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                    </button>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div><label className={labelClass}>Ad Soyad</label><input type="text" value={ref_.ad} onChange={e => handleArrayChange('referanslar', i, 'ad', e.target.value)} placeholder="Mehmet Yılmaz" className={inputClass} /></div>
                      <div><label className={labelClass}>Ünvan</label><input type="text" value={ref_.unvan} onChange={e => handleArrayChange('referanslar', i, 'unvan', e.target.value)} placeholder="Takım Lideri" className={inputClass} /></div>
                      <div><label className={labelClass}>Şirket</label><input type="text" value={ref_.sirket} onChange={e => handleArrayChange('referanslar', i, 'sirket', e.target.value)} placeholder="ABC Teknoloji" className={inputClass} /></div>
                      <div><label className={labelClass}>Telefon</label><input type="tel" value={ref_.telefon} onChange={e => handleArrayChange('referanslar', i, 'telefon', e.target.value)} placeholder="05XX XXX XX XX" className={inputClass} /></div>
                      <div className="md:col-span-2"><label className={labelClass}>E-Posta</label><input type="email" value={ref_.email || ''} onChange={e => handleArrayChange('referanslar', i, 'email', e.target.value)} placeholder="referans@email.com" className={inputClass} /></div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-800 flex justify-between items-center shrink-0 bg-gray-900/80">
          <div className="flex items-center gap-2 text-gray-500 text-xs">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
            Verileriniz taslak olarak kaydedilir
          </div>
          <div className="flex space-x-3">
            <button onClick={onClose} className="px-5 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-sm font-bold text-gray-300 hover:bg-gray-700 transition-colors">Kapat</button>
            <button onClick={handleSave} disabled={loading} className="px-6 py-2.5 bg-gray-700 rounded-lg text-sm font-bold text-white hover:bg-gray-600 disabled:opacity-50 transition-colors">
              {loading ? 'İşleniyor...' : '💾 Taslağı Kaydet'}
            </button>
            <button onClick={handleGenerateAndUploadPdf} disabled={loading} className="px-6 py-2.5 bg-indigo-600 rounded-lg text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-50 transition-colors shadow-lg shadow-indigo-600/20">
              {loading ? 'Oluşturuluyor...' : '🚀 CV Oluştur ve Yükle'}
            </button>
          </div>
        </div>
      </div>

      {/* Hidden CV Template for PDF Generation */}
      <div className="absolute opacity-0 pointer-events-none" style={{ left: '-9999px', top: 0, zIndex: -50 }}>
        <div id="cv-template-to-pdf" className="bg-white text-black p-10 w-[800px] min-h-[1122px] shadow-none">
          <div className="border-b-2 border-gray-800 pb-5 mb-6">
            <h1 className="text-4xl font-bold text-gray-900 uppercase tracking-tight">{cvData.kisisel.adSoyad || 'İsim Soyisim'}</h1>
            <div className="text-sm text-gray-700 mt-3 flex flex-wrap gap-4 font-medium">
              {cvData.iletisim.email && <span>📧 {cvData.iletisim.email}</span>}
              {cvData.iletisim.telefon && <span>📱 {cvData.iletisim.telefon}</span>}
              {cvData.iletisim.sehir && <span>📍 {cvData.iletisim.sehir}</span>}
            </div>
            <div className="text-sm text-gray-600 mt-1 flex flex-wrap gap-4">
              {cvData.iletisim.linkedIn && <span>🔗 {cvData.iletisim.linkedIn}</span>}
              {cvData.iletisim.github && <span>💻 {cvData.iletisim.github}</span>}
            </div>
          </div>
          
          {cvData.kisisel.ozet && (
            <div className="mb-6">
              <h2 className="text-lg font-bold border-b-2 border-gray-200 text-gray-800 pb-1 mb-3 uppercase tracking-wide">Kariyer Özeti</h2>
              <p className="text-sm text-gray-700 leading-relaxed">{cvData.kisisel.ozet}</p>
            </div>
          )}

          {cvData.deneyim.length > 0 && (
            <div className="mb-6">
              <h2 className="text-lg font-bold border-b-2 border-gray-200 text-gray-800 pb-1 mb-3 uppercase tracking-wide">İş Deneyimi</h2>
              <div className="space-y-5">
                {cvData.deneyim.map((d, i) => (
                  <div key={i}>
                    <div className="flex justify-between items-baseline mb-1">
                      <span className="font-bold text-gray-900 text-base">{d.pozisyon} <span className="font-medium text-gray-600 mx-1">|</span> {d.sirket}</span>
                      <span className="text-xs font-semibold text-gray-500 bg-gray-100 px-2 py-1 rounded">{d.baslangic} - {d.bitis}</span>
                    </div>
                    <p className="text-sm text-gray-700 whitespace-pre-line leading-relaxed">{d.aciklama}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {cvData.egitim.length > 0 && (
            <div className="mb-6">
              <h2 className="text-lg font-bold border-b-2 border-gray-200 text-gray-800 pb-1 mb-3 uppercase tracking-wide">Eğitim</h2>
              <div className="space-y-4">
                {cvData.egitim.map((e, i) => (
                  <div key={i}>
                    <div className="flex justify-between items-baseline mb-1">
                      <span className="font-bold text-gray-900">{e.okul}</span>
                      <span className="text-xs font-semibold text-gray-500 bg-gray-100 px-2 py-1 rounded">{e.baslangic} - {e.bitis}</span>
                    </div>
                    <div className="text-sm text-gray-700">
                      {e.derece} - {e.bolum} {e.not && <span className="font-medium ml-2">GNO: {e.not}</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {cvData.yetenekler && (
            <div className="mb-6">
              <h2 className="text-lg font-bold border-b-2 border-gray-200 text-gray-800 pb-1 mb-3 uppercase tracking-wide">Yetenekler</h2>
              <p className="text-sm text-gray-700 leading-relaxed">{cvData.yetenekler}</p>
            </div>
          )}

          {(cvData.diller.length > 0 || cvData.sertifikalar.length > 0) && (
            <div className="grid grid-cols-2 gap-8 mb-6">
              {cvData.diller.length > 0 && (
                <div>
                  <h2 className="text-lg font-bold border-b-2 border-gray-200 text-gray-800 pb-1 mb-3 uppercase tracking-wide">Diller</h2>
                  <ul className="text-sm text-gray-700 space-y-1.5 list-disc list-inside">
                    {cvData.diller.map((d, i) => <li key={i}><span className="font-semibold">{d.dil}</span> - {d.seviye}</li>)}
                  </ul>
                </div>
              )}
              {cvData.sertifikalar.length > 0 && (
                <div>
                  <h2 className="text-lg font-bold border-b-2 border-gray-200 text-gray-800 pb-1 mb-3 uppercase tracking-wide">Sertifikalar</h2>
                  <ul className="text-sm text-gray-700 space-y-2 list-disc list-inside">
                    {cvData.sertifikalar.map((s, i) => <li key={i}><span className="font-semibold">{s.ad}</span><br/><span className="text-xs text-gray-500 ml-4">{s.kurum} {s.tarih && `(${s.tarih})`}</span></li>)}
                  </ul>
                </div>
              )}
            </div>
          )}
          
          {cvData.projeler.length > 0 && (
            <div className="mb-6">
              <h2 className="text-lg font-bold border-b-2 border-gray-200 text-gray-800 pb-1 mb-3 uppercase tracking-wide">Projeler</h2>
              <div className="space-y-4">
                {cvData.projeler.map((p, i) => (
                  <div key={i}>
                    <div className="font-bold text-gray-900 mb-1">{p.ad} <span className="text-xs text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded ml-2 font-medium">{p.teknolojiler}</span></div>
                    <p className="text-sm text-gray-700 leading-relaxed">{p.aciklama}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CvBuilder;
