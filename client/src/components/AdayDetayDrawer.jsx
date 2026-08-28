import React from 'react';

const AdayDetayDrawer = ({ isOpen, onClose, basvuru, ilan }) => {
    if (!isOpen || !basvuru) return null;

    return (
        <div className="fixed inset-0 z-50 overflow-hidden">
            <div className="absolute inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={onClose}></div>
            <div className="fixed inset-y-0 right-0 max-w-md w-full flex">
                <div className="h-full flex flex-col bg-white shadow-xl overflow-y-scroll w-full">
                    <div className="px-6 py-6 border-b border-gray-200 flex items-center justify-between">
                        <h2 className="text-xl font-bold text-gray-900">Aday Detayları</h2>
                        <button onClick={onClose} className="text-gray-400 hover:text-gray-500">
                            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                    <div className="p-6 flex-1">
                        {/* Aday Bilgileri */}
                        <div className="mb-6">
                            <h3 className="text-lg font-bold text-indigo-700 mb-2">{basvuru.adSoyad}</h3>
                            <p className="text-sm text-gray-600 mb-1"><strong>Pozisyon:</strong> {ilan ? ilan.baslik : ''}</p>
                            <p className="text-sm text-gray-600 mb-1"><strong>E-Posta:</strong> {basvuru.eposta}</p>
                            <p className="text-sm text-gray-600 mb-1"><strong>Telefon:</strong> {basvuru.telefon}</p>
                        </div>
                        
                        {/* AI Sonuçları */}
                        <div className="mb-6 bg-indigo-50 p-4 rounded-xl">
                            <h4 className="font-bold text-indigo-800 mb-2">AI Değerlendirmesi</h4>
                            <div className="flex items-center gap-4 mb-3">
                                <div className="text-2xl font-black text-indigo-600">{basvuru.aiPuan != null ? `${basvuru.aiPuan}/100` : '-'}</div>
                                <div>
                                    <span className={"px-2 py-1 text-xs font-bold rounded-md "}>
                                        {basvuru.aiOnElemeUygunMu ? 'Uygun' : 'Uygun Değil'}
                                    </span>
                                </div>
                            </div>
                            <p className="text-sm text-gray-700 whitespace-pre-wrap">{basvuru.aiOnElemeRaporu || 'Rapor bulunmuyor.'}</p>
                        </div>

                        {/* Mülakat Bilgileri */}
                        <div className="mb-6 border border-gray-200 p-4 rounded-xl">
                            <h4 className="font-bold text-gray-800 mb-2">AI Mülakat</h4>
                            <p className="text-sm text-gray-600 mb-2"><strong>Durum:</strong> {basvuru.aiDurum || 'Yapılmadı'}</p>
                            <p className="text-sm text-gray-600 whitespace-pre-wrap">{basvuru.aiDegerlendirme || 'Değerlendirme henüz yok.'}</p>
                        </div>
                    </div>
                    
                    <div className="p-6 border-t border-gray-200 bg-gray-50 flex gap-3">
                        <button onClick={() => window.open(`http://localhost:5004/api/Basvurular/cv-indir/${basvuru.id}`, "_blank")} className="flex-1 bg-white border border-gray-300 text-gray-700 font-bold py-2 px-4 rounded-xl hover:bg-gray-50">
                            CV İndir
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdayDetayDrawer;





