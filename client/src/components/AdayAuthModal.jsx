import React, { useState } from 'react';
import api from '../api';

const AdayAuthModal = ({ isOpen, onClose, onLoginSuccess }) => {
  const [isLogin, setIsLogin] = useState(true); // Giriş yap mi, Kayıt ol mu?
  const [formData, setFormData] = useState({
    adSoyad: '',
    eposta: '',
    sifre: '',
    telefon: '',
    universite: '',
    bolum: ''
  });
  const [hata, setHata] = useState('');
  const [basari, setBasari] = useState('');

  if (!isOpen) return null;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setHata('');
    setBasari('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setHata('');
    setBasari('');

    // Basit e-posta format kontrolü (Geçersiz e-posta engeli)
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.eposta)) {
      setHata('Lütfen geçerli bir e-posta adresi giriniz.');
      return;
    }

    try {
      if (isLogin) {
        const response = await api.post('/adayauth/login', {
          email: formData.eposta,
          sifre: formData.sifre
        });
        
        const data = response.data;
        localStorage.setItem('adayToken', data.token);
        localStorage.setItem('adayAdSoyad', data.adayAdSoyad);
        localStorage.setItem('adayId', data.adayId);
        localStorage.setItem('adayEmail', data.email);
        
        setBasari('Giriş başarılı! Yönlendiriliyorsunuz...');
        setTimeout(() => {
          onLoginSuccess(data);
          onClose();
        }, 1000);
      } else {
        const payload = {
          AdSoyad: formData.adSoyad,
          Email: formData.eposta,
          Sifre: formData.sifre,
          Telefon: formData.telefon,
          Universite: formData.universite,
          Bolum: formData.bolum,
          CvDosyaYolu: ""
        };
        const response = await api.post('/adayauth/register', payload);
        
        setBasari('Kayıt başarılı! Şimdi giriş yapabilirsiniz.');
        setIsLogin(true);
      }
    } catch (err) {
      setHata(err.response?.data?.title || err.response?.data || err.message || 'Sunucu bağlantı hatası.');
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full p-6 relative shadow-xl">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 font-bold text-lg"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
          </svg>
        </button>

        <div className="flex border-b mb-6">
          <button
            className={`flex-1 pb-2 font-semibold text-center ${isLogin ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-400'}`}
            onClick={() => { setIsLogin(true); setHata(''); setBasari(''); }}
          >
            Giriş Yap
          </button>
          <button
            className={`flex-1 pb-2 font-semibold text-center {!isLogin ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-400'}`}
            onClick={() => { setIsLogin(false); setHata(''); setBasari(''); }}
          >
            Kayıt Ol
          </button>
        </div>

        {hata && <div className="bg-red-50 text-red-600 p-3 rounded mb-4 text-sm">{hata}</div>}
        {basari && <div className="bg-green-50 text-green-600 p-3 rounded mb-4 text-sm">{basari}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Ad Soyad</label>
                <input
                  type="text"
                  name="adSoyad"
                  value={formData.adSoyad}
                  onChange={handleChange}
                  required={!isLogin}
                  className="w-full bg-blue-50 text-gray-800 border border-blue-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="Adınız Soyadınız"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Telefon</label>
                <input
                  type="tel"
                  name="telefon"
                  value={formData.telefon}
                  onChange={handleChange}
                  required={!isLogin}
                  className="w-full bg-blue-50 text-gray-800 border border-blue-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="05XX XXX XX XX"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Üniversite</label>
                <input
                  type="text"
                  name="universite"
                  value={formData.universite}
                  onChange={handleChange}
                  required={!isLogin}
                  className="w-full bg-blue-50 text-gray-800 border border-blue-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="Üniversite Adı"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Bölüm</label>
                <input
                  type="text"
                  name="bolum"
                  value={formData.bolum}
                  onChange={handleChange}
                  required={!isLogin}
                  className="w-full bg-blue-50 text-gray-800 border border-blue-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="Bölümünüz"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">E-posta Adresi</label>
            <input
              type="email"
              name="eposta"
              value={formData.eposta}
              onChange={handleChange}
              required
              className="w-full bg-blue-50 text-gray-800 border border-blue-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="ornek@mail.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Şifre</label>
            <input
              type="password"
              name="sifre"
              value={formData.sifre}
              onChange={handleChange}
              required
              className="w-full bg-blue-50 text-gray-800 border border-blue-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition duration-200"
          >
            {isLogin ? 'Giriş Yap' : 'Kayıt Ol'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdayAuthModal;                   
