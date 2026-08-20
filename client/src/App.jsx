import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AnaSayfa from './components/AnaSayfa';
import AdayEkrani from './components/AdayEkrani';
import AdayKayit from './components/AdayKayit';
import AdayProfil from './components/AdayProfil';
import BasvuruTakip from './components/BasvuruTakip';
import AdminGiris from './components/AdminGiris';
import AdminPanel from './components/AdminPanel';
import AdminKayit from './components/AdminKayit';
import AdminSifremiUnuttum from './components/AdminSifremiUnuttum';
import BasvuruYonetimi from './components/BasvuruYonetimi';
import ZoomTokenFetcher from './components/ZoomTokenFetcher';
import LogDashboard from './components/LogDashboard';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AnaSayfa />} />
        
        {/* Aday Ekranları */}
        <Route path="/pozisyonlar" element={<AdayEkrani />} />
        <Route path="/kayit" element={<AdayKayit />} />
        <Route path="/profil" element={<AdayProfil />} />
        <Route path="/takip" element={<BasvuruTakip />} />
        
        {/* Yönetici Ekranları */}
        <Route path="/admin" element={<AdminGiris />} />
        <Route path="/admin-giris" element={<Navigate to="/admin" replace />} />
        <Route path="/admin-kayit" element={<AdminKayit />} />
        <Route path="/admin-sifremi-unuttum" element={<AdminSifremiUnuttum />} />
        <Route path="/admin-panel" element={<BasvuruYonetimi />} />
        
        {/* Zoom */}
        <Route path="/api/zoom/token" element={<ZoomTokenFetcher />} />
        
        {/* IT Ekranları */}
        <Route path="/it-panel" element={<LogDashboard />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
