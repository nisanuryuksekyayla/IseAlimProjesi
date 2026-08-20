import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api';

const AdminSifremiUnuttum = () => {
  const [adim, setAdim] = useState(1);
  const [eposta, setEposta] = useState('');
  const [kod, setKod] = useState('');
  const [yeniSifre, setYeniSifre] = useState('');
  const [hata, setHata] = useState('');
  const [mesaj, setMesaj] = useState('');
  const navigate = useNavigate();

  const handleIstekGonder = async (e) => {
    e.preventDefault();
    setHata('');
    setMesaj('');

    try {
      const response = await api.post('/AdminAuth/sifremi-unuttum-istek', { eposta });
      setMesaj(response.data.mesaj || 'Şifre sıfırlama kodu e-postanıza gönderildi.');
      setAdim(2);
    } catch (error) {
      setHata(error.response?.data || 'İşlem sırasında bir hata oluştu.');
    }
  };

  const handleSifreYenile = async (e) => {
    e.preventDefault();
    setHata('');
    setMesaj('');

    try {
      const response = await api.post('/AdminAuth/sifre-yenile', { eposta, kod, yeniSifre });
      setMesaj(response.data.mesaj || 'Şifreniz başarıyla yenilendi.');
      alert('Şifreniz başarıyla yenilendi. Şimdi giriş yapabilirsiniz.');
      navigate('/admin');
    } catch (error) {
      setHata(error.response?.data || 'Hatalı kod veya işlem sırasında bir hata oluştu.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-xl p-8">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-gray-800">Şifremi Unuttum</h2>
          <p className="text-gray-500 mt-2 text-sm">
            {adim === 1 ? "Kayıtlı yönetici e-posta adresinizi girin." : "E-postanıza gelen kodu ve yeni şifrenizi girin."}
          </p>
        </div>

        {hata && (
          <div className="mb-6 p-4 bg-red-50 text-red-600 text-sm font-semibold rounded-xl text-center border border-red-100">
            {typeof hata === 'string' ? hata : "Bir hata oluştu"}
          </div>
        )}
        
        {mesaj && adim === 1 && (
          <div className="mb-6 p-4 bg-green-50 text-green-700 text-sm font-semibold rounded-xl text-center border border-green-100">
            {mesaj}
          </div>
        )}

        {adim === 1 ? (
          <form onSubmit={handleIstekGonder} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">E-posta Adresi</label>
              <input 
                type="email" 
                value={eposta} 
                onChange={(e) => setEposta(e.target.value)} 
                className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                required 
              />
            </div>
            <button 
              type="submit" 
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3.5 rounded-xl transition-all shadow-md hover:shadow-lg active:scale-[0.98]"
            >
              Doğrulama Kodu Gönder
            </button>
            <div className="text-center mt-4">
              <Link to="/admin" className="text-sm font-semibold text-indigo-600 hover:text-indigo-800">
                Giriş Ekranına Dön
              </Link>
              <span className="text-gray-300 mx-2">|</span>
              <Link to="/" className="text-sm font-semibold text-gray-500 hover:text-gray-700">
                Ana Sayfaya Dön
              </Link>
            </div>
          </form>
        ) : (
          <form onSubmit={handleSifreYenile} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Doğrulama Kodu</label>
              <input 
                type="text" 
                value={kod} 
                onChange={(e) => setKod(e.target.value)} 
                className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-center tracking-[0.5em] font-bold text-lg transition-colors"
                maxLength="6"
                required 
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Yeni Şifre</label>
              <input 
                type="password" 
                value={yeniSifre} 
                onChange={(e) => setYeniSifre(e.target.value)} 
                className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                required 
              />
            </div>
            <button 
              type="submit" 
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3.5 rounded-xl transition-all shadow-md hover:shadow-lg active:scale-[0.98]"
            >
              Şifremi Yenile
            </button>
            <div className="text-center mt-4">
              <button 
                type="button"
                onClick={() => setAdim(1)}
                className="text-sm font-semibold text-indigo-600 hover:text-indigo-800"
              >
                Geri Dön
              </button>
              <span className="text-gray-300 mx-2">|</span>
              <Link to="/" className="text-sm font-semibold text-gray-500 hover:text-gray-700">
                Ana Sayfaya Dön
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default AdminSifremiUnuttum;
