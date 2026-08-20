import React from 'react';
import { Link } from 'react-router-dom';

const AnaSayfa = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-gray-50">
      <div className="text-center mb-12">
        <span className="text-xs font-bold text-indigo-600 bg-indigo-100 px-3 py-1 rounded-full uppercase tracking-wider">Kariyer ve Yönetim Portalı</span>
        <h1 className="text-4xl font-extrabold text-gray-900 mt-4 mb-2">İş Alım ve Yönetim Sistemi</h1>
        <p className="text-gray-500">Lütfen devam etmek istediğiniz paneli seçin.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl w-full">
        
        {/* 1. KART: Açık Pozisyonlar */}
        <Link to="/pozisyonlar" className="bg-white rounded-2xl p-8 shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 flex flex-col items-center text-center group">
          <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
          </div>
          <h2 className="text-xl font-bold text-gray-800 mb-3">Açık Pozisyonlar</h2>
          <p className="text-sm text-gray-500 mb-6 flex-grow">Şirketimizdeki güncel iş ilanlarını görüntüleyin ve anında başvuru yapın.</p>
          <span className="text-sm font-semibold text-blue-600 group-hover:text-blue-800">İlanlara Git &rarr;</span>
        </Link>

        {/* 2. KART: Aday Girişi */}
        <Link to="/takip" className="bg-white rounded-2xl p-8 shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 flex flex-col items-center text-center group">
          <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
          </div>
          <h2 className="text-xl font-bold text-gray-800 mb-3">Aday Girişi</h2>
          <p className="text-sm text-gray-500 mb-6 flex-grow">Sisteme giriş yaparak mevcut başvurularınızı takip edin veya profilinizi güncelleyin.</p>
          <span className="text-sm font-semibold text-indigo-600 group-hover:text-indigo-800">Aday Ekranına Git &rarr;</span>
        </Link>

        {/* 3. KART: İK Girişi */}
        <Link to="/admin" className="bg-white rounded-2xl p-8 shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 flex flex-col items-center text-center group">
          <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
          </div>
          <h2 className="text-xl font-bold text-gray-800 mb-3">İK Yönetici Girişi</h2>
          <p className="text-sm text-gray-500 mb-6 flex-grow">İnsan kaynakları personeli için yönetim, ilan açma ve mülakat paneli.</p>
          <span className="text-sm font-semibold text-emerald-600 group-hover:text-emerald-800">Yönetici Paneline Git &rarr;</span>
        </Link>

      </div>
    </div>
  );
};

export default AnaSayfa;
