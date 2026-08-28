import React, { useState } from 'react';
import api from '../api';
import { useNavigate, Link } from 'react-router-dom';

const AdminGiris = () => {
    const [eposta, setEposta] = useState('');
    const [sifre, setSifre] = useState('');
    const [sicilNo, setSicilNo] = useState('');
    const [kod, setKod] = useState('');
    const [adim, setAdim] = useState(1); // 1: Eposta/Şifre/SicilNo, 2: Doğrulama Kodu
    const [hata, setHata] = useState('');
    const [basariMesaji, setBasariMesaji] = useState('');
    const [yukleniyor, setYukleniyor] = useState(false);
    const navigate = useNavigate();

    const handleLoginIstek = async (e) => {
        e.preventDefault();
        setHata('');
        setBasariMesaji('');
        setYukleniyor(true);
        
        // E-posta Regex Doğrulaması
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(eposta)) {
            setHata('Lütfen geçerli bir e-posta adresi giriniz.');
            setYukleniyor(false);
            return;
        }
        
        try {
            const response = await api.post('/adminauth/login-istek', {
                eposta: eposta,
                sifre: sifre,
                sicilNo: sicilNo
            });
            
            // İstek başarılıysa 2. adıma geç
            setBasariMesaji(response.data.mesaj || "Doğrulama kodu gönderildi.");
            setAdim(2);
        } catch (error) {
            if (error.response && typeof error.response.data === 'string') {
                setHata(error.response.data); 
            } else if (error.response?.data?.errors) {
                const errorMessages = Object.values(error.response.data.errors).flat().join(' ');
                setHata(errorMessages);
            } else if (error.response?.data?.message) {
                setHata(error.response.data.message);
            } else {
                setHata('Giriş isteği başarısız oldu.');
            }
        } finally {
            setYukleniyor(false);
        }
    };

    const handleLoginOnayla = async (e) => {
        e.preventDefault();
        setHata('');
        setYukleniyor(true);
        setBasariMesaji('');

        try {
            const response = await api.post('/adminauth/login-onayla', {
                eposta: eposta,
                kod: kod
            });

            localStorage.setItem('adminToken', response.data.token);
            try {
                let adminIsim = "Yönetici";
                if (eposta.toLowerCase().includes('yuksekyaylanisanur')) {
                    adminIsim = "Nisanur Yüksekyayla";
                } else {
                    const epostaParts = eposta.split('@')[0].split('.');
                    adminIsim = epostaParts.map(p => p.charAt(0).toUpperCase() + p.slice(1)).join(' ');
                }
                localStorage.setItem('adminAdSoyad', adminIsim);
            } catch (e) {}
            navigate('/admin-panel', { replace: true }); 
        } catch (error) {
            if (error.response && typeof error.response.data === 'string') {
                setHata(error.response.data); 
            } else if (error.response?.data?.message) {
                setHata(error.response.data.message);
            } else {
                setHata('Doğrulama başarısız. Kodu yanlış veya süresi dolmuş olabilir.');
            }
        } finally {
            setYukleniyor(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
            <div className="sm:mx-auto sm:w-full sm:max-w-md">
                <h2 className="text-center text-3xl font-extrabold text-gray-900 tracking-tight">
                    Yönetici Girişi (2FA)
                </h2>
            </div>
            
            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
                <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
                    <div>
                        {hata && (
                            <div className="mt-4 bg-red-50 border-l-4 border-red-500 p-4 rounded-md">
                                <p className="text-sm font-bold text-red-700">{hata}</p>
                            </div>
                        )}
                        {basariMesaji && (
                            <div className="mt-4 bg-green-50 border-l-4 border-green-500 p-4 rounded-md">
                                <p className="text-sm font-bold text-green-700">{basariMesaji}</p>
                            </div>
                        )}
                    </div>
                    
                    {adim === 1 && (
                        <form className="mt-8 space-y-6" onSubmit={handleLoginIstek}>
                            <div className="space-y-5">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                                        E-posta Adresi
                                    </label>
                                    <input
                                        type="email"
                                        value={eposta}
                                        onChange={(e) => setEposta(e.target.value)}
                                        className="appearance-none block w-full px-4 py-3 bg-white text-gray-900 border border-blue-200 rounded-xl placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-colors"
                                        placeholder="ornek@sirket.com"
                                        required
                                    />
                                </div>
                                
                                <div>
                                    <div className="flex justify-between items-center mb-1">
                                        <label className="block text-sm font-semibold text-gray-700">
                                            Şifre
                                        </label>
                                        <Link to="/admin-sifremi-unuttum" className="text-xs font-semibold text-indigo-600 hover:text-indigo-800">
                                            Şifremi Unuttum?
                                        </Link>
                                    </div>
                                    <input
                                        type="password"
                                        value={sifre}
                                        onChange={(e) => setSifre(e.target.value)}
                                        onCopy={(e) => e.preventDefault()}
                                        onCut={(e) => e.preventDefault()}
                                        onPaste={(e) => e.preventDefault()}
                                        className="appearance-none block w-full px-4 py-3 bg-white text-gray-900 border border-blue-200 rounded-xl placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-colors"
                                        placeholder="••••••••"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                                        Sicil Numarası
                                    </label>
                                    <input
                                        type="text"
                                        value={sicilNo}
                                        onChange={(e) => setSicilNo(e.target.value)}
                                        className="appearance-none block w-full px-4 py-3 bg-white text-gray-900 border border-blue-200 rounded-xl placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-colors"
                                        placeholder="Örn: 123456"
                                        required
                                    />
                                </div>
                            </div>
                            
                            <div>
                                <button 
                                    type="submit" 
                                    disabled={yukleniyor}
                                    className={`w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-bold text-white transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 ${yukleniyor ? 'bg-indigo-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700'}`}
                                >
                                    {yukleniyor ? 'Gönderiliyor...' : 'Doğrulama Kodu Gönder'}
                                </button>
                            </div>
                            
                            <div className="text-center mt-4 border-t pt-4">
                                <p className="text-sm text-gray-600">
                                    Hesabınız yok mu? <Link to="/admin-kayit" className="font-bold text-indigo-600 hover:text-indigo-500">Kayıt Ol</Link>
                                </p>
                            </div>
                        </form>
                    )}

                    {adim === 2 && (
                        <form className="mt-8 space-y-6" onSubmit={handleLoginOnayla}>
                            <div className="space-y-5">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                                        6 Haneli Doğrulama Kodu
                                    </label>
                                    <input
                                        type="text"
                                        value={kod}
                                        onChange={(e) => setKod(e.target.value)}
                                        className="appearance-none block w-full px-4 py-3 bg-white text-gray-900 border border-blue-200 rounded-xl placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-center tracking-widest text-lg font-bold transition-colors"
                                        placeholder="XXXXXX"
                                        required
                                    />
                                </div>
                            </div>
                            
                            <div>
                                <button 
                                    type="submit" 
                                    disabled={yukleniyor}
                                    className={`w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-bold text-white transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 ${yukleniyor ? 'bg-green-400 cursor-not-allowed' : 'bg-green-600 hover:bg-green-700'}`}
                                >
                                    {yukleniyor ? 'Doğrulanıyor...' : 'Giriş Yap'}
                                </button>
                            </div>
                            <div className="mt-4 text-center">
                                <button 
                                    type="button"
                                    onClick={() => setAdim(1)}
                                    className="text-sm text-indigo-600 hover:text-indigo-500"
                                >
                                    Geri Dön
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminGiris;