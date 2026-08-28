import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api';

const AdayKayit = ({ onKayitBasarili }) => {
    const [aday, setAday] = useState({
        ad: '',
        soyad: '',
        email: '',
        telefon: '',
        sifre: '',
        universite: '',
        bolum: ''
    });
    const [mesaj, setMesaj] = useState('');
    const navigate = useNavigate();

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setAday({ ...aday, [name]: value });
    };

    const handleKayit = async (e) => {
        e.preventDefault();
        setMesaj('');

        // Genel E-posta Regex Doğrulaması
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(aday.email)) {
            setMesaj('error: Lütfen geçerli bir e-posta adresi giriniz. (Örn: isim@sirket.com)');
            return;
        }

        try {
            // Backend modeline uygun payload oluşturuyoruz
            const payload = {
                AdSoyad: `${aday.ad} ${aday.soyad}`.trim(),
                Email: aday.email,
                Telefon: aday.telefon,
                Universite: aday.universite,
                Bolum: aday.bolum,
                Sifre: aday.sifre,
                CvDosyaYolu: ""
            };

            const response = await api.post('/adayauth/register', payload);
            setMesaj(`success: Kayıt işleminiz başarıyla tamamlandı! Aday ID'niz: ${response.data.id || ''}. İlanlara yönlendiriliyorsunuz...`);
            setTimeout(() => {
                if(onKayitBasarili) {
                    onKayitBasarili(response.data.id);
                }
                navigate('/pozisyonlar');
            }, 3000);
        } catch (error) {
            console.error("Kayıt sırasında hata oluştu:", error);
            // Hata mesajını detaylandırmak için:
            const errorMsg = error.response?.data?.title || error.response?.data || 'Kayıt oluşturulamadı. Lütfen bilgilerinizi kontrol edin.';
            setMesaj(`error: ${typeof errorMsg === 'string' ? errorMsg : JSON.stringify(errorMsg)}`);
        }
    };

    return (
        <div className="min-h-screen flex bg-white">
            <div className="hidden lg:block relative w-0 flex-1 bg-gradient-to-br from-indigo-500 via-indigo-600 to-indigo-800">
                <div className="absolute inset-0 h-full w-full flex flex-col justify-center px-16 lg:px-24 text-white">
                    <h2 className="text-4xl lg:text-5xl font-extrabold tracking-tight mb-4">
                        Kariyer Kapısı
                    </h2>
                    <p className="text-xl lg:text-2xl text-indigo-100 font-light mb-8 max-w-lg">
                        Yeteneklerinizi keşfedebilmemiz ve size en uygun pozisyonları sunabilmemiz için hemen profilinizi oluşturun.
                    </p>
                    <div className="flex gap-4 items-center">
                        <div className="w-12 h-1 bg-white/30 rounded-full"></div>
                        <div className="w-12 h-1 bg-white/30 rounded-full"></div>
                        <div className="w-24 h-1 bg-white rounded-full"></div>
                    </div>
                </div>
            </div>

            <div className="flex-1 flex flex-col justify-center py-12 px-4 sm:px-6 lg:flex-none lg:px-20 xl:px-24">
                <div className="mx-auto w-full max-w-sm lg:w-96">
                    <h2 className="mt-6 text-3xl font-extrabold text-gray-900 tracking-tight">
                        Aday Kayıt Formu
                    </h2>
                    <p className="mt-2 text-sm text-gray-600">
                        İlanlara başvurabilmek için lütfen bilgilerinizi girin. Veya <button onClick={() => navigate('/pozisyonlar')} className="font-bold text-indigo-600 hover:text-indigo-500">Giriş Yap</button>
                    </p>

                    <div className="mt-8">
                        {mesaj && (
                            <div className={`mb-4 p-4 rounded-md text-sm font-bold ${mesaj.startsWith('success') ? 'bg-green-50 text-green-700 border-l-4 border-green-500' : 'bg-red-50 text-red-700 border-l-4 border-red-500'}`}>
                                {mesaj.replace('success: ', '').replace('error: ', '')}
                            </div>
                        )}

                        <form onSubmit={handleKayit} className="space-y-5">
                            <div>
                                <label htmlFor="ad" className="block text-sm font-semibold text-gray-700 mb-1">Ad</label>
                                <input id="ad" name="ad" type="text" required value={aday.ad} onChange={handleInputChange} className="appearance-none block w-full px-4 py-3 bg-blue-50 text-gray-800 border border-blue-200 rounded-xl placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-colors" />
                            </div>

                            <div>
                                <label htmlFor="soyad" className="block text-sm font-semibold text-gray-700 mb-1">Soyad</label>
                                <input id="soyad" name="soyad" type="text" required value={aday.soyad} onChange={handleInputChange} className="appearance-none block w-full px-4 py-3 bg-blue-50 text-gray-800 border border-blue-200 rounded-xl placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-colors" />
                            </div>

                            <div>
                                <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-1">E-posta</label>
                                <input id="email" name="email" type="email" required value={aday.email} onChange={handleInputChange} className="appearance-none block w-full px-4 py-3 bg-blue-50 text-gray-800 border border-blue-200 rounded-xl placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-colors" />
                            </div>

                            <div>
                                <label htmlFor="telefon" className="block text-sm font-semibold text-gray-700 mb-1">Telefon</label>
                                <input id="telefon" name="telefon" type="tel" required value={aday.telefon} onChange={handleInputChange} placeholder="05XX XXX XX XX" className="appearance-none block w-full px-4 py-3 bg-blue-50 text-gray-800 border border-blue-200 rounded-xl placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-colors" />
                            </div>

                            <div>
                                <label htmlFor="universite" className="block text-sm font-semibold text-gray-700 mb-1">Üniversite</label>
                                <input id="universite" name="universite" type="text" required value={aday.universite} onChange={handleInputChange} className="appearance-none block w-full px-4 py-3 bg-blue-50 text-gray-800 border border-blue-200 rounded-xl placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-colors" />
                            </div>

                            <div>
                                <label htmlFor="bolum" className="block text-sm font-semibold text-gray-700 mb-1">Bölüm</label>
                                <input id="bolum" name="bolum" type="text" required value={aday.bolum} onChange={handleInputChange} className="appearance-none block w-full px-4 py-3 bg-blue-50 text-gray-800 border border-blue-200 rounded-xl placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-colors" />
                            </div>

                            <div>
                                <label htmlFor="sifre" className="block text-sm font-semibold text-gray-700 mb-1">Şifre</label>
                                <input id="sifre" name="sifre" type="password" required value={aday.sifre} onChange={handleInputChange} className="appearance-none block w-full px-4 py-3 bg-blue-50 text-gray-800 border border-blue-200 rounded-xl placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-colors" />
                            </div>

                            <div>
                                <button type="submit" className="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors">
                                    Kaydı Tamamla
                                </button>
                            </div>
                        </form>
                        
                        <div className="mt-6">
                            <div className="relative">
                                <div className="absolute inset-0 flex items-center">
                                    <div className="w-full border-t border-gray-300" />
                                </div>
                                <div className="relative flex justify-center text-sm">
                                    <span className="px-2 bg-white text-gray-500 font-medium">
                                        Veya
                                    </span>
                                </div>
                            </div>

                            <div className="mt-6 flex justify-center">
                                <Link to="/pozisyonlar" className="text-sm font-bold text-indigo-600 hover:text-indigo-500">
                                    Kayıt olmadan pozisyonlara dön &rarr;
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdayKayit;
