import React, { useState } from 'react';
import api from '../api';
import { useNavigate, Link } from 'react-router-dom';

const AdminKayit = () => {
    const [form, setForm] = useState({ eposta: '', sifre: '', sicilNo: '' });
    const [mesaj, setMesaj] = useState('');
    const [hata, setHata] = useState('');
    const navigate = useNavigate();

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMesaj('');
        setHata('');

        try {
            const response = await api.post('/yoneticiler/register', {
                eposta: form.eposta,
                sifre: form.sifre,
                sicilNo: form.sicilNo
            });
            setMesaj('Kayıt başarılı! Giriş sayfasına yönlendiriliyorsunuz...');
            setTimeout(() => {
                navigate('/admin');
            }, 1500);
        } catch (error) {
            if (error.response && typeof error.response.data === 'string') {
                setHata(error.response.data);
            } else if (error.response?.data?.errors) {
                const errorMessages = Object.values(error.response.data.errors).flat().join(' ');
                setHata(errorMessages);
            } else if (error.response?.data?.message) {
                setHata(error.response.data.message);
            } else {
                setHata('Kayıt başarısız. Lütfen bilgilerinizi kontrol edin.');
            }
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-8 bg-white p-10 rounded-2xl shadow-xl border border-gray-100">
                <div>
                    <h2 className="text-center text-3xl font-extrabold text-gray-900 tracking-tight">
                        Yeni Yönetici Kaydı
                    </h2>
                    <p className="mt-2 text-center text-sm text-gray-600">
                        Sisteme yeni bir yönetici eklemek için formu doldurun.
                    </p>
                    {hata && (
                        <div className="mt-4 bg-red-50 border-l-4 border-red-500 p-4 rounded-md">
                            <p className="text-sm font-bold text-red-700 text-center">{hata}</p>
                        </div>
                    )}
                    {mesaj && (
                        <div className="mt-4 bg-green-50 border-l-4 border-green-500 p-4 rounded-md">
                            <p className="text-sm font-bold text-green-700 text-center">{mesaj}</p>
                        </div>
                    )}
                </div>

                <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                    <div className="space-y-5">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">
                                E-posta Adresi
                            </label>
                            <input
                                type="email"
                                name="eposta"
                                value={form.eposta}
                                onChange={handleChange}
                                className="appearance-none block w-full px-4 py-3 bg-white text-gray-900 border border-gray-300 rounded-xl placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-colors"
                                placeholder="ornek@sirket.com"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">
                                Şifre
                            </label>
                            <input
                                type="password"
                                name="sifre"
                                value={form.sifre}
                                onChange={handleChange}
                                className="appearance-none block w-full px-4 py-3 bg-white text-gray-900 border border-gray-300 rounded-xl placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-colors"
                                placeholder="â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">
                                Sicil Numarası
                            </label>
                            <input
                                type="text"
                                name="sicilNo"
                                value={form.sicilNo}
                                onChange={handleChange}
                                className="appearance-none block w-full px-4 py-3 bg-white text-gray-900 border border-gray-300 rounded-xl placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-colors"
                                placeholder="Örn: 123456"
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <button
                            type="submit"
                            className="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
                        >
                            Kayıt Ol
                        </button>
                    </div>
                </form>

                <div className="text-center mt-4">
                    <Link to="/admin" className="text-sm font-medium text-indigo-600 hover:text-indigo-500">
                        Zaten hesabınız var mı? Giriş yapın
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default AdminKayit;
