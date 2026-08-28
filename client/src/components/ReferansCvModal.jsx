import { useState } from 'react';
import api from '../api';

const ReferansCvModal = ({ isOpen, onClose, ilanlar, onEslestirmeTamamlandi }) => {
    const [dosya, setDosya] = useState(null);
    const [ilanId, setIlanId] = useState('');
    const [yukleniyor, setYukleniyor] = useState(false);
    const [hata, setHata] = useState('');
    const [sonuclar, setSonuclar] = useState(null);

    if (!isOpen) return null;

    const handleDosyaSec = (e) => {
        if (e.target.files && e.target.files[0]) {
            setDosya(e.target.files[0]);
        }
    };

    const handleEslestir = async () => {
        if (!dosya) {
            setHata('Lütfen örnek bir CV dosyası seçin.');
            return;
        }

        setYukleniyor(true);
        setHata('');
        setSonuclar(null);

        const formData = new FormData();
        formData.append('dosya', dosya);
        if (ilanId) {
            formData.append('ilanId', ilanId);
        }

        try {
            const response = await api.post('/YapayZeka/referans-eslestir', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            
            if (response.data && response.data.sonuclar && response.data.sonuclar.length > 0) {
                setSonuclar(response.data.sonuclar);
            } else {
                onEslestirmeTamamlandi(response.data);
                onClose();
            }
        } catch (err) {
            let errorText = 'Eşleştirme sırasında bir hata oluştu.';
            if (err.response?.data) {
                errorText = typeof err.response.data === 'string' ? err.response.data : (err.response.data.mesaj || err.response.data.message || errorText);
            }
            setHata(errorText);
        } finally {
            setYukleniyor(false);
        }
    };

    const handleSonuclariKapat = () => {
        onEslestirmeTamamlandi();
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:p-0">
                <div className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75" onClick={!yukleniyor ? handleSonuclariKapat : null}></div>
                
                <div className={`relative inline-block w-full ${sonuclar ? 'max-w-4xl' : 'max-w-lg'} p-6 overflow-hidden text-left align-middle transition-all transform bg-white shadow-xl rounded-2xl`}>
                    <div className="absolute top-0 right-0 pt-4 pr-4">
                        <button onClick={!yukleniyor ? handleSonuclariKapat : null} className="text-gray-400 hover:text-gray-500 focus:outline-none">
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                        </button>
                    </div>

                    {!sonuclar ? (
                        <div className="sm:flex sm:items-start">
                            <div className="flex items-center justify-center flex-shrink-0 w-12 h-12 mx-auto bg-indigo-100 rounded-full sm:mx-0 sm:h-10 sm:w-10">
                                <span className="text-2xl">🌟</span>
                            </div>
                            <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
                                <h3 className="text-lg font-bold leading-6 text-gray-900">Yıldız Profil ile Klonla</h3>
                                <div className="mt-2">
                                    <p className="text-sm text-gray-500">
                                        Memnun kaldığınız örnek bir çalışanın CV'sini yükleyin. Yapay zeka sistemdeki adayları bu profile ne kadar benzediğine göre incelesin ve detaylı rapor sunsun!
                                    </p>
                                </div>

                                <div className="mt-5 space-y-4">
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-1">Hedef İlan (Opsiyonel)</label>
                                        <select value={ilanId} onChange={(e) => setIlanId(e.target.value)} className="w-full px-4 py-2 text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500">
                                            <option value="">Tüm Adaylar İçinde Ara</option>
                                            {ilanlar.map(ilan => (
                                                <option key={ilan.id} value={ilan.id}>{ilan.baslik}</option>
                                            ))}
                                        </select>
                                    </div>
                                    
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-1">Örnek Çalışan CV'si (PDF)</label>
                                        <input type="file" accept=".pdf" onChange={handleDosyaSec} className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer" />
                                    </div>
                                </div>
                                
                                {hata && <div className="mt-4 text-sm text-red-600 bg-red-50 p-3 rounded-xl">{hata}</div>}
                            </div>
                        </div>
                    ) : (
                        <div>
                            <h3 className="text-xl font-bold leading-6 text-gray-900 mb-4 flex items-center">
                                <span className="text-2xl mr-2">🌟</span> Yıldız Profil Eşleşme Sonuçları
                            </h3>
                            <p className="text-sm text-gray-500 mb-4">
                                Yapay zeka tüm adayları yüklediğiniz CV'ye göre kıyasladı. İşte detaylı benzerlik raporları:
                            </p>
                            
                            <div className="max-h-[60vh] overflow-y-auto pr-2">
                                <div className="space-y-4">
                                    {sonuclar.map((sonuc, idx) => (
                                        <div key={idx} className={`p-4 rounded-xl border ${sonuc.puan >= 80 ? 'bg-green-50 border-green-200' : sonuc.puan >= 50 ? 'bg-orange-50 border-orange-200' : 'bg-red-50 border-red-200'}`}>
                                            <div className="flex justify-between items-start mb-2">
                                                <h4 className="font-bold text-lg text-gray-900">{sonuc.adayAdi}</h4>
                                                <div className="flex flex-col items-end">
                                                    <span className={`text-xl font-black ${sonuc.puan >= 80 ? 'text-green-700' : sonuc.puan >= 50 ? 'text-orange-700' : 'text-red-700'}`}>
                                                        {sonuc.puan} Puan
                                                    </span>
                                                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full mt-1 ${sonuc.uygunMu ? 'bg-green-200 text-green-800' : 'bg-red-200 text-red-800'}`}>
                                                        {sonuc.uygunMu ? 'BENZER / UYGUN' : 'BENZEMİYOR'}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="text-sm text-gray-700 bg-white p-3 rounded-lg border border-gray-100 shadow-sm">
                                                <strong className="text-gray-900">Yapay Zeka Yorumu:</strong><br/>
                                                {sonuc.rapor}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                    
                    {!sonuclar ? (
                        <div className="mt-6 sm:flex sm:flex-row-reverse">
                            <button type="button" disabled={yukleniyor || !dosya} onClick={handleEslestir} className="w-full inline-flex justify-center rounded-xl border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-bold text-white hover:bg-indigo-700 focus:outline-none sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50">
                                {yukleniyor ? 'Yapay Zeka Analiz Ediyor...' : 'Eşleştir ve Sırala'}
                            </button>
                            <button type="button" disabled={yukleniyor} onClick={onClose} className="mt-3 w-full inline-flex justify-center rounded-xl border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-bold text-gray-700 hover:bg-gray-50 focus:outline-none sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm">
                                İptal
                            </button>
                        </div>
                    ) : (
                        <div className="mt-6 sm:flex sm:flex-row-reverse">
                            <button type="button" onClick={handleSonuclariKapat} className="w-full inline-flex justify-center rounded-xl border border-transparent shadow-sm px-6 py-2 bg-indigo-600 text-base font-bold text-white hover:bg-indigo-700 focus:outline-none sm:ml-3 sm:w-auto sm:text-sm">
                                Tamam ve Kapat
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ReferansCvModal;
