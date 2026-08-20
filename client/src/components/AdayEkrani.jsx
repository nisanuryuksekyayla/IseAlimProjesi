import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';
import AdayAuthModal from './AdayAuthModal';

const AdayEkrani = () => {
    const navigate = useNavigate();
    
    // İlan ve Sorgulama State
    const [aktifIlanlar, setAktifIlanlar] = useState([]);
    const [aramaMetni, setAramaMetni] = useState('');
    const [secilenSektor, setSecilenSektor] = useState('');
    const [takipSorguNo, setTakipSorguNo] = useState('');
    const [sorguSonucu, setSorguSonucu] = useState(null);
    
    // Auth State
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [user, setUser] = useState(null);
    const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

    // Modals
    const [basvuruBasarili, setBasvuruBasarili] = useState(null);
    const [cvSecimModalAcik, setCvSecimModalAcik] = useState(false);
    const [misafirModalAcik, setMisafirModalAcik] = useState(false);
    const [seciliIlanIslemde, setSeciliIlanIslemde] = useState(null);
    const [ilanDetayModalAcik, setIlanDetayModalAcik] = useState(false);
    const [kullaniciCvleri, setKullaniciCvleri] = useState([]);
    const [secilenCvId, setSecilenCvId] = useState('');

    const [misafirForm, setMisafirForm] = useState({
        adSoyad: '',
        eposta: '',
        telefon: '',
        cvDosyasi: null
    });

    // Uygulama Başlangıcı
    useEffect(() => {
        const token = localStorage.getItem('adayToken');
        if (token) {
            setIsLoggedIn(true);
            setUser({
                id: localStorage.getItem('adayId'),
                adSoyad: localStorage.getItem('adayAdSoyad'),
                email: localStorage.getItem('adayEmail')
            });
        }
        aktifIlanlariGetir();
    }, []);

    const aktifIlanlariGetir = async () => {
        try {
            const response = await api.get('/ilanlar/aktif');
            let ilanlar = Array.isArray(response.data) ? response.data : [];
            ilanlar = ilanlar.map(i => ({
                ...i,
                sektor: i.sektor ? i.sektor.replace(/^:\s*/, '').trim() : i.sektor
            }));
            setAktifIlanlar(ilanlar);
        } catch (error) {
            console.error("Aktif ilanlar getirilemedi:", error);
            setAktifIlanlar([]);
        }
    };

    const handleLoginSuccess = (data) => {
        setIsLoggedIn(true);
        setUser({
            id: data.adayId,
            adSoyad: data.adayAdSoyad,
            email: data.email
        });
    };

    const handleLogout = () => {
        if (!window.confirm("Çıkış yapmak istediğinize emin misiniz?")) return;
        localStorage.removeItem('adayToken');
        localStorage.removeItem('adayId');
        localStorage.removeItem('adayAdSoyad');
        localStorage.removeItem('adayEmail');
        setIsLoggedIn(false);
        setUser(null);
    };

    // TEK TIKLA BAŞVURU (One-Click Apply)
    const handleHemenBasvurClick = async (ilan) => {
        if (!isLoggedIn) {
            setIsAuthModalOpen(true);
            return;
        }

        try {
            // 1. Kullanıcının CV'si var mı kontrol et
            const cvResponse = await api.get('/AdayCv/listem');
            const cvler = cvResponse.data;

            if (!cvler || cvler.length === 0) {
                if (window.confirm("Başvuru yapabilmek için profilinizde yüklü bir CV bulunması gerekiyor. Şimdi profilinize gidip CV yüklemek ister misiniz?")) {
                    navigate('/profil');
                }
                return;
            }

            // CV seçimi modalını aç
            setKullaniciCvleri(cvler);
            
            // Varsayılan CV'yi veya ilkini ön seçili yap
            const varsayilan = cvler.find(c => c.varsayilanMi) || cvler[0];
            setSecilenCvId(varsayilan.id.toString());
            
            setSeciliIlanIslemde(ilan);
            setCvSecimModalAcik(true);

        } catch (error) {
            console.error("CV'ler getirilirken hata:", error);
            alert("CV bilgileriniz alınırken bir hata oluştu.");
        }
    };

    const handleBasvuruyuTamamla = async () => {
        if (!secilenCvId) {
            alert("Lütfen başvurmak için bir CV seçin.");
            return;
        }

        const secilenCv = kullaniciCvleri.find(c => c.id.toString() === secilenCvId);
        
        try {
            // 2. Başvuruyu Gönder
            const basvuruData = {
                ilanId: seciliIlanIslemde.id,
                adayId: parseInt(user.id),
                eposta: user.email,
                adSoyad: user.adSoyad,
                telefon: "Kayıtlı Profil Telefonu", // Backend validation için dummy
                cvYolu: secilenCv.dosyaAdi 
            };

            const basvuruResponse = await api.post('/basvurular', basvuruData);
            
            if (basvuruResponse.status === 201 || basvuruResponse.status === 200) {
                const takipNo = basvuruResponse.data.takipNumarasi || basvuruResponse.data.TakipNumarasi || basvuruResponse.data.takipNumarasi;
                setCvSecimModalAcik(false);
                setBasvuruBasarili({
                    ilanBaslik: seciliIlanIslemde.baslik,
                    takipNo: takipNo
                });
                setSeciliIlanIslemde(null);
            }
        } catch (error) {
            console.error("Başvuru sırasında hata:", error);
            
            let errorMessage = 'Başvuru yapılırken bir sorun oluştu.';
            if (error.response?.data) {
                if (typeof error.response.data === 'string') {
                    errorMessage = error.response.data;
                } else if (error.response.data.errors) {
                    errorMessage = Object.values(error.response.data.errors).flat().join('\n');
                } else if (error.response.data.title) {
                    errorMessage = error.response.data.title;
                } else {
                    errorMessage = JSON.stringify(error.response.data);
                }
            }
            alert(`Hata: ${errorMessage}`);
        }
    };

    const handleHizliCvYukle = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('dosya', file);

        try {
            const response = await api.post('/AdayCv/yukle', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            alert("CV başarıyla yüklendi.");
            // Kullanıcı CV'lerini yeniden getir
            const cvResponse = await api.get('/AdayCv');
            setKullaniciCvleri(cvResponse.data);
            if (cvResponse.data.length > 0) {
                setSecilenCvId(cvResponse.data[cvResponse.data.length - 1].id.toString());
            }
        } catch (error) {
            console.error("CV yükleme hatası", error);
            alert("CV yüklenirken bir hata oluştu.");
        }
    };

    const handleMisafirBasvuruGonder = async (e) => {
        e.preventDefault();
        
        if (!misafirForm.cvDosyasi) {
            alert("Lütfen bir CV dosyası yükleyin.");
            return;
        }

        const formData = new FormData();
        formData.append('ilanId', seciliIlanIslemde.id);
        formData.append('adSoyad', misafirForm.adSoyad);
        formData.append('eposta', misafirForm.eposta);
        formData.append('telefon', misafirForm.telefon);
        formData.append('cvDosyasi', misafirForm.cvDosyasi);

        try {
            const response = await fetch('https://localhost:7198/api/Basvurular/misafir', {
                method: 'POST',
                body: formData
            });

            if (response.ok) {
                const data = await response.json();
                const takipNo = data.takipNumarasi || data.TakipNumarasi;
                setMisafirModalAcik(false);
                setBasvuruBasarili({
                    ilanBaslik: seciliIlanIslemde.baslik,
                    takipNo: takipNo
                });
                setSeciliIlanIslemde(null);
                setMisafirForm({ adSoyad: '', eposta: '', telefon: '', cvDosyasi: null }); // Reset form
            } else {
                const errData = await response.json().catch(() => ({}));
                alert(errData.message || errData.title || 'Başvuru yapılırken bir sorun oluştu.');
            }
        } catch (error) {
            console.error("Misafir başvuru hatası:", error);
            alert('Bağlantı hatası: Başvuru yapılamadı.');
        }
    };

    const handleDurumSorgula = async (e) => {
        e.preventDefault();
        try {
            // URL'de # karakteri fragment olarak algılandığı için temizliyoruz
            const temizSorgu = takipSorguNo.replace(/#/g, '').trim();
            
            if (!temizSorgu) {
                alert('Lütfen geçerli bir e-posta veya takip numarası giriniz.');
                return;
            }

            const response = await api.get(`/basvurular/durum-sorgula/${encodeURIComponent(temizSorgu)}`);
            setSorguSonucu(response.data);
        } catch (error) {
            alert('Bu e-posta veya takip numarasına ait başvuru bulunamadı.');
            setSorguSonucu(null);
        }
    };

    const copyTakipNo = (takipNo) => {
        navigator.clipboard.writeText(takipNo);
        alert('Takip numarası kopyalandı!');
    };

    return (
        <div className="min-h-screen bg-gray-50 py-10 px-4">
            <AdayAuthModal 
                isOpen={isAuthModalOpen} 
                onClose={() => setIsAuthModalOpen(false)} 
                onLoginSuccess={handleLoginSuccess}
            />

            {/* Kayıt Olmadan Hızlı Başvuru Modalı */}
            {misafirModalAcik && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 my-8">
                        <div className="flex justify-between items-center mb-6 border-b pb-4">
                            <h3 className="text-xl font-bold text-gray-900">Hızlı Başvuru (Kayıt Olmadan)</h3>
                            <button onClick={() => setMisafirModalAcik(false)} className="text-gray-400 hover:text-gray-600 p-2">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                            </button>
                        </div>
                        
                        <p className="text-sm text-gray-500 mb-6">
                            <strong>{seciliIlanIslemde?.baslik}</strong> pozisyonu için misafir olarak başvuruyorsunuz. Bilgilerinizi aşağıya girin.
                        </p>

                        <form onSubmit={handleMisafirBasvuruGonder} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Adınız Soyadınız</label>
                                <input 
                                    type="text" 
                                    required 
                                    value={misafirForm.adSoyad}
                                    onChange={e => setMisafirForm({...misafirForm, adSoyad: e.target.value})}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">E-posta Adresiniz</label>
                                <input 
                                    type="email" 
                                    required 
                                    value={misafirForm.eposta}
                                    onChange={e => setMisafirForm({...misafirForm, eposta: e.target.value})}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Telefon Numaranız</label>
                                <input 
                                    type="tel" 
                                    required 
                                    value={misafirForm.telefon}
                                    onChange={e => setMisafirForm({...misafirForm, telefon: e.target.value})}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">CV Yükle (Zorunlu)</label>
                                <input 
                                    type="file" 
                                    required 
                                    accept=".pdf,.doc,.docx"
                                    onChange={e => setMisafirForm({...misafirForm, cvDosyasi: e.target.files[0]})}
                                    className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                                />
                            </div>
                            
                            <div className="pt-4 flex gap-3">
                                <button 
                                    type="button"
                                    onClick={() => setMisafirModalAcik(false)}
                                    className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold py-3 rounded-xl transition-colors"
                                >
                                    İptal
                                </button>
                                <button 
                                    type="submit"
                                    className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl transition-colors"
                                >
                                    Başvuruyu Gönder
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* CV Seçim Modalı */}
            {cvSecimModalAcik && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold text-gray-900">Başvuruyu Tamamla</h3>
                            <button onClick={() => setCvSecimModalAcik(false)} className="text-gray-400 hover:text-gray-600">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                            </button>
                        </div>
                        
                        <p className="text-gray-600 mb-4">
                            <strong>{seciliIlanIslemde?.baslik}</strong> pozisyonu için hangi CV'nizi kullanmak istersiniz?
                        </p>

                        <div className="space-y-3 mb-6 max-h-60 overflow-y-auto">
                            {kullaniciCvleri.map(cv => (
                                <label key={cv.id} className={`flex items-center p-4 border rounded-xl cursor-pointer transition-colors ${secilenCvId === cv.id.toString() ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200 hover:bg-gray-50'}`}>
                                    <input 
                                        type="radio" 
                                        name="cvSecim" 
                                        value={cv.id} 
                                        checked={secilenCvId === cv.id.toString()}
                                        onChange={(e) => setSecilenCvId(e.target.value)}
                                        className="h-4 w-4 text-indigo-600 border-gray-300 focus:ring-indigo-500"
                                    />
                                    <div className="ml-3">
                                        <span className="block text-sm font-bold text-gray-900">{cv.dosyaAdi}</span>
                                        <span className="block text-xs text-gray-500">Yüklenme: {new Date(cv.yuklemeTarihi).toLocaleDateString()} {cv.varsayilanMi && <span className="ml-2 text-indigo-600 font-semibold">(Aktif CV)</span>}</span>
                                    </div>
                                </label>
                            ))}
                        </div>

                        <div className="flex gap-3 mt-4">
                            <label className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold py-3 rounded-xl transition-colors text-center cursor-pointer">
                                Yeni CV Yükle
                                <input type="file" className="hidden" accept=".pdf,.doc,.docx" onChange={handleHizliCvYukle} />
                            </label>
                        </div>

                        <div className="flex gap-3 mt-4">
                            <button 
                                onClick={() => setCvSecimModalAcik(false)}
                                className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold py-3 rounded-xl transition-colors"
                            >
                                İptal
                            </button>
                            <button 
                                onClick={handleBasvuruyuTamamla}
                                className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl transition-colors"
                            >
                                Başvuruyu Tamamla
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* İlan Detay Modalı */}
            {ilanDetayModalAcik && seciliIlanIslemde && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden">
                        {/* Sabit Başlık */}
                        <div className="flex justify-between items-start bg-white p-6 border-b z-10 shrink-0 shadow-sm">
                            <div>
                                <h3 className="text-2xl font-bold text-gray-900">{seciliIlanIslemde.baslik}</h3>
                                <div className="flex gap-4 mt-2 text-sm font-medium text-gray-600">
                                    <span className="bg-gray-100 px-3 py-1 rounded-full">🏢 {seciliIlanIslemde.departman}</span>
                                    <span className="bg-gray-100 px-3 py-1 rounded-full">📍 {seciliIlanIslemde.lokasyon}</span>
                                    {seciliIlanIslemde.sektor && (
                                        <span className="bg-gray-100 px-3 py-1 rounded-full">💼 {seciliIlanIslemde.sektor}</span>
                                    )}
                                </div>
                            </div>
                            <button onClick={() => setIlanDetayModalAcik(false)} className="text-gray-400 hover:text-gray-600 bg-gray-50 hover:bg-gray-100 p-2 rounded-full transition-colors">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                            </button>
                        </div>
                        
                        {/* Kaydırılabilir İçerik */}
                        <div className="p-6 overflow-y-auto space-y-6">
                            {seciliIlanIslemde.resimYolu && (
                                <img src={seciliIlanIslemde.resimYolu} alt="İlan Görseli" className="w-full h-auto max-h-80 object-cover rounded-xl" />
                            )}
                            
                            <div>
                                <h4 className="text-lg font-bold text-gray-800 mb-2">İş Tanımı</h4>
                                <p className="text-gray-600 whitespace-pre-wrap">{seciliIlanIslemde.aciklama}</p>
                            </div>

                            {seciliIlanIslemde.sorumluluklar && (
                                <div>
                                    <h4 className="text-lg font-bold text-gray-800 mb-2">Sorumluluklar</h4>
                                    <p className="text-gray-600 whitespace-pre-wrap">{seciliIlanIslemde.sorumluluklar}</p>
                                </div>
                            )}

                            {seciliIlanIslemde.gereksinimler && (
                                <div>
                                    <h4 className="text-lg font-bold text-gray-800 mb-2">Gereksinimler</h4>
                                    <p className="text-gray-600 whitespace-pre-wrap">{seciliIlanIslemde.gereksinimler}</p>
                                </div>
                            )}

                            {seciliIlanIslemde.ayricaliklar && (
                                <div>
                                    <h4 className="text-lg font-bold text-gray-800 mb-2">Ayrıcalıklar</h4>
                                    <p className="text-gray-600 whitespace-pre-wrap">{seciliIlanIslemde.ayricaliklar}</p>
                                </div>
                            )}
                        </div>

                        <div className="mt-6 pt-6 border-t bg-white">
                            <button 
                                onClick={() => {
                                    setIlanDetayModalAcik(false);
                                    handleHemenBasvurClick(seciliIlanIslemde);
                                }}
                                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl transition-colors"
                            >
                                Hemen Başvur
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Başarı Modalı */}
            {basvuruBasarili && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 text-center">
                        <div className="w-16 h-16 bg-green-100 text-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                        </div>
                        <h3 className="text-2xl font-bold text-gray-900 mb-2">Tebrikler!</h3>
                        <p className="text-gray-600 mb-6"><strong>{basvuruBasarili.ilanBaslik}</strong> pozisyonu için başvurunuz başarıyla alındı.</p>
                        
                        <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 mb-6">
                            <p className="text-sm text-gray-500 mb-1">Takip Numaranız</p>
                            <div className="flex items-center justify-center gap-3">
                                <span className="text-2xl font-mono font-bold text-indigo-700 tracking-wider">{basvuruBasarili.takipNo}</span>
                                <button 
                                    onClick={() => copyTakipNo(basvuruBasarili.takipNo)}
                                    className="p-2 text-indigo-600 hover:bg-indigo-100 rounded-lg transition-colors"
                                    title="Kopyala"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"></path></svg>
                                </button>
                            </div>
                        </div>

                        <button 
                            onClick={() => setBasvuruBasarili(null)}
                            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl transition-colors"
                        >
                            Tamam
                        </button>
                    </div>
                </div>
            )}

            <div className="w-full">
                {/* Header */}
                <div className="flex justify-between items-center mb-8 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <div>
                        <h1 className="text-3xl font-extrabold text-gray-900">Kariyer Portalı</h1>
                        <p className="text-gray-500 mt-1">Tek Tıkla Başvuru & Kariyer Fırsatları</p>
                    </div>
                    <div>
                        {isLoggedIn ? (
                            <div className="flex items-center space-x-4">
                                <span className="text-gray-700 font-medium">Hoş Geldiniz, {user?.adSoyad}</span>
                                <Link to="/profil" className="bg-indigo-100 hover:bg-indigo-200 text-indigo-700 px-4 py-2 rounded-lg font-semibold transition-colors">
                                    Profilim
                                </Link>
                                <button onClick={handleLogout} className="text-red-600 hover:text-red-800 font-medium px-2">
                                    Çıkış Yap
                                </button>
                            </div>
                        ) : (
                            <button 
                                onClick={() => setIsAuthModalOpen(true)}
                                className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-lg font-medium transition-colors shadow-sm"
                            >
                                Giriş Yap / Kayıt Ol
                            </button>
                        )}
                    </div>
                </div>

                <div className="flex flex-col lg:flex-row gap-8">
                    {/* Sol Taraf: İlanlar */}
                    <div className="flex-2 w-full lg:w-2/3 space-y-6">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b pb-4 gap-4">
                            <h2 className="text-xl font-bold text-gray-800">Güncel İlanlar</h2>
                            <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
                                <select
                                    value={secilenSektor}
                                    onChange={(e) => setSecilenSektor(e.target.value)}
                                    className="w-full sm:w-48 px-4 py-2 bg-blue-50 text-gray-800 border border-blue-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 transition-colors"
                                >
                                    <option value="">Tüm Sektörler</option>
                                    {[...new Set([
                                        ...aktifIlanlar.map(i => i.sektor).filter(Boolean)
                                    ])].sort().map(s => (
                                        <option key={s} value={s}>{s}</option>
                                    ))}
                                </select>
                                <input 
                                    type="text" 
                                    placeholder="Pozisyon ara..." 
                                    value={aramaMetni} 
                                    onChange={(e) => setAramaMetni(e.target.value)}
                                    className="w-full sm:w-64 px-4 py-2 bg-blue-50 text-gray-800 border border-blue-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 transition-colors"
                                />
                            </div>
                        </div>
                        
                        {aktifIlanlar.filter(ilan => 
                            (aramaMetni === '' || ilan.baslik.toLowerCase().includes(aramaMetni.toLowerCase())) &&
                            (secilenSektor === '' || (ilan.sektor && ilan.sektor.toLowerCase().includes(secilenSektor.toLowerCase())))
                        ).length === 0 ? (
                            <div className="bg-white p-8 rounded-2xl shadow-sm text-center border border-gray-100">
                                <p className="text-gray-500">Şu an açık bir pozisyon bulunmuyor.</p>
                            </div>
                        ) : (
                            <div className="grid gap-6">
                                {aktifIlanlar.filter(ilan => 
                                    (aramaMetni === '' || ilan.baslik.toLowerCase().includes(aramaMetni.toLowerCase())) &&
                                    (secilenSektor === '' || (ilan.sektor && ilan.sektor.toLowerCase().includes(secilenSektor.toLowerCase())))
                                ).map(ilan => (
                                    <div 
                                        key={ilan.id} 
                                        onClick={() => { setSeciliIlanIslemde(ilan); setIlanDetayModalAcik(true); }}
                                        className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow relative overflow-hidden flex flex-col md:flex-row gap-6 cursor-pointer"
                                    >
                                        {ilan.resimYolu && (
                                            <div className="w-full md:w-1/3 shrink-0">
                                                <img 
                                                    src={ilan.resimYolu} 
                                                    alt={ilan.baslik} 
                                                    className="w-full h-48 md:h-full object-cover rounded-xl"
                                                />
                                            </div>
                                        )}
                                        <div className="flex-1">
                                            <h3 className="text-xl font-bold text-indigo-700 mb-2">{ilan.baslik}</h3>
                                        <div className="flex gap-4 mb-4 text-sm font-medium text-gray-600">
                                            <span className="bg-gray-100 px-3 py-1 rounded-full">🏢 {ilan.departman}</span>
                                            <span className="bg-gray-100 px-3 py-1 rounded-full">📍 {ilan.lokasyon}</span>
                                        </div>
                                        <p className="text-gray-600 mb-6">{ilan.aciklama}</p>
                                        
                                        <div className="flex flex-col sm:flex-row gap-3">
                                            <button 
                                                onClick={(e) => { e.stopPropagation(); handleHemenBasvurClick(ilan); }}
                                                className="flex-1 bg-indigo-50 text-indigo-600 hover:bg-indigo-600 hover:text-white px-6 py-2.5 rounded-lg font-bold transition-colors flex items-center justify-center gap-2"
                                            >
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                                                Hemen Başvur
                                            </button>
                                            
                                            {!isLoggedIn && (
                                                <button 
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setSeciliIlanIslemde(ilan);
                                                        setMisafirModalAcik(true);
                                                    }}
                                                    className="flex-1 bg-white text-indigo-600 border border-indigo-200 hover:bg-indigo-50 px-6 py-2.5 rounded-lg font-bold transition-colors flex items-center justify-center gap-2"
                                                >
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg>
                                                    Kayıt Olmadan Hızlı Başvuru
                                                </button>
                                            )}
                                        </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Sağ Taraf: Sorgulama */}
                    <div className="flex-1 w-full lg:w-1/3">
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 sticky top-6 max-h-[calc(100vh-3rem)] overflow-y-auto">
                            <h3 className="text-xl font-bold text-gray-800 mb-2">Başvuru Durumu Sorgula</h3>
                            <p className="text-sm text-gray-500 mb-6">Başvurunuzdan sonra size verilen 8 haneli takip numarasını veya kayıtlı e-postanızı giriniz.</p>
                            
                            <form onSubmit={handleDurumSorgula} className="space-y-4">
                                <input 
                                    type="text" 
                                    placeholder="Örn: ornek@gmail.com" 
                                    value={takipSorguNo} 
                                    onChange={(e) => setTakipSorguNo(e.target.value)}
                                    required 
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-gray-50"
                                />
                                <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-lg transition-colors shadow-sm">
                                    Sorgula
                                </button>
                            </form>

                            {sorguSonucu && Array.isArray(sorguSonucu) && (
                                <div className="mt-6 space-y-4">
                                    {sorguSonucu.map(sonuc => (
                                        <div key={sonuc.id} className="p-4 bg-indigo-50 border-l-4 border-indigo-500 rounded-r-lg text-sm">
                                            <p><strong className="text-gray-700">Pozisyon:</strong> <span className="font-medium text-gray-900">{sonuc.ilan?.baslik || "Bilinmiyor"}</span></p>
                                            <p><strong className="text-gray-700">Takip No:</strong> <span className="font-medium text-gray-900">{sonuc.basvuruNumarasi}</span></p>
                                            <p><strong className="text-gray-700">Tarih:</strong> <span className="font-medium text-gray-900">{new Date(sonuc.basvuruTarihi).toLocaleDateString()}</span></p>
                                            <div className="pt-2 mt-2 border-t border-indigo-100 flex items-center justify-between">
                                                <strong className="text-gray-700">Durum:</strong> 
                                                <span className={`px-2 py-1 rounded-full font-bold text-xs ${
                                                    sonuc.durum === 'Onaylandı' ? 'bg-green-100 text-green-700' : 
                                                    sonuc.durum === 'Reddedildi' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                                                }`}>
                                                    {sonuc.durum || 'Bekliyor'}
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdayEkrani;
