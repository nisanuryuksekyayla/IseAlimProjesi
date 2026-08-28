import React from 'react';

const AiRaporModal = ({ aiSonuc, aiYukleniyor, onClose, adSoyad }) => {
    if (!aiSonuc && !aiYukleniyor) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-900/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
                <div className="flex justify-between items-center px-6 py-4 border-b border-gray-100">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-100 to-indigo-100 flex items-center justify-center text-indigo-600">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                                {aiSonuc?.durum === 'Tamamlandı' && !aiSonuc?.onayMesaji ? 'AI Mülakat Raporu' : 'AI Mülakatı Atama Ekranı'}
                                <span className="bg-indigo-100 text-indigo-700 text-xs px-2 py-1 rounded-full font-bold">Beta</span>
                            </h3>
                            {adSoyad && <p className="text-sm text-gray-500">{adSoyad} - {aiSonuc?.durum === 'Tamamlandı' && !aiSonuc?.onayMesaji ? 'AI Mülakat Sonuçları' : 'AI Mülakat Ataması'}</p>}
                        </div>
                    </div>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-2 rounded-full hover:bg-gray-100 transition-colors">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-6 bg-gray-50">
                    {aiYukleniyor ? (
                        <div className="py-12 flex flex-col items-center justify-center space-y-4">
                            <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
                            <p className="text-indigo-600 font-semibold animate-pulse">İK Agent işlemi yapıyor...</p>
                        </div>
                    ) : aiSonuc?.durum === 'Onaylandı' ? (
                        <div className="py-12 flex flex-col items-center justify-center space-y-4 text-center">
                            <div className="w-16 h-16 bg-green-50 text-green-500 rounded-full flex items-center justify-center mb-2">
                                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                            </div>
                            <h4 className="text-lg font-bold text-gray-800">Aday Zaten Onaylandı</h4>
                            <p className="text-sm text-gray-500 max-w-sm">{aiSonuc.onayMesaji}</p>
                        </div>
                    ) : aiSonuc?.durum === 'Hata' ? (
                        <div className="py-12 flex flex-col items-center justify-center space-y-4 text-center">
                            <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mb-2">
                                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                            </div>
                            <h4 className="text-lg font-bold text-gray-800">İşlem Başarısız</h4>
                            <p className="text-sm text-gray-500 max-w-sm">{aiSonuc.mesaj}</p>
                        </div>
                    ) : aiSonuc?.durum === 'Atandı' ? (
                        <div className="py-12 flex flex-col items-center justify-center space-y-4 text-center">
                            <div className="w-16 h-16 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mb-2">
                                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                            </div>
                            <h4 className="text-lg font-bold text-gray-800">Mülakat Atandı</h4>
                            <p className="text-sm text-gray-500 max-w-sm">Yapay zeka mülakat soruları adaya iletildi. Adayın soruları yanıtlaması bekleniyor.</p>
                        </div>
                    ) : aiSonuc?.durum === 'Tamamlandı' || aiSonuc?.puan !== undefined ? (
                        <div className="space-y-6">
                        {/* Puan ve Özet Kartı */}
                        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm flex flex-col md:flex-row gap-6">
                            <div className="shrink-0 flex flex-col items-center justify-center bg-indigo-50 rounded-xl p-6 w-full md:w-48">
                                <span className="text-sm font-bold text-indigo-400 uppercase tracking-wider mb-2">Başarı Puanı</span>
                                <div className="text-5xl font-black text-indigo-600">
                                    {aiSonuc.puan || "0"}
                                    <span className="text-2xl text-indigo-300">/100</span>
                                </div>
                            </div>
                            <div className="flex-1">
                                <h4 className="text-lg font-bold text-gray-800 mb-3 flex items-center gap-2">
                                    <svg className="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                                    Genel Değerlendirme Özeti
                                </h4>
                                <p className="text-gray-600 leading-relaxed bg-gray-50 p-4 rounded-lg border border-gray-100">
                                    {aiSonuc.degerlendirme || "Değerlendirme bulunamadı."}
                                </p>
                            </div>
                        </div>

                        {/* Soru ve Cevaplar */}
                        {aiSonuc.sorular && aiSonuc.sorular.length > 0 && (
                            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                                <div className="px-6 py-4 bg-gray-100 border-b border-gray-200">
                                    <h4 className="text-md font-bold text-gray-800">Soru ve Cevap Detayları</h4>
                                </div>
                                <ul className="divide-y divide-gray-100">
                                    {aiSonuc.sorular.map((soru, index) => (
                                        <li key={index} className="p-6 hover:bg-gray-50 transition-colors">
                                            <div className="flex gap-4 items-start mb-4">
                                                <span className="w-8 h-8 shrink-0 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-sm font-bold mt-0.5">S{index + 1}</span>
                                                <span className="text-base font-semibold text-gray-800 pt-1 leading-relaxed">{soru}</span>
                                            </div>
                                            <div className="flex gap-4 items-start pl-1">
                                                <span className="w-8 h-8 shrink-0 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-sm font-bold mt-0.5">C</span>
                                                <div className="text-base text-gray-700 bg-white p-4 rounded-xl w-full border border-gray-200 shadow-sm relative overflow-hidden">
                                                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-emerald-400"></div>
                                                    {aiSonuc.adayCevaplari?.[index] || <span className="italic text-gray-400">Cevaplanmadı / Süre Bitti</span>}
                                                </div>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                    ) : null}
                </div>

                <div className="px-6 py-4 border-t border-gray-100 bg-white flex justify-end">
                    <button onClick={onClose} className="px-6 py-2 bg-gray-900 text-white font-semibold rounded-lg hover:bg-gray-800 transition-colors shadow-sm">
                        Kapat
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AiRaporModal;
