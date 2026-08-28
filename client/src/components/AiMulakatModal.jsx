import React, { useState, useEffect, useRef } from 'react';
import api from '../api';

const AiMulakatModal = ({ basvuru, onClose, onComplete }) => {
  const [cevaplar, setCevaplar] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [kameraAcik, setKameraAcik] = useState(false);
  const [kameraHatasi, setKameraHatasi] = useState('');
  const videoRef = useRef(null);
  
  const SURE_DAKIKA = 10;
  const [kalanSaniye, setKalanSaniye] = useState(SURE_DAKIKA * 60);
  
  // Tab changing logic
  const submitRef = useRef(null);

  if (!basvuru || !basvuru.aiSorular) return null;

  let sorular = [];
  try {
    let raw = basvuru.aiSorular.trim();
    if (raw.startsWith("```json")) raw = raw.substring(7);
    else if (raw.startsWith("```")) raw = raw.substring(3);
    if (raw.endsWith("```")) raw = raw.substring(0, raw.length - 3);
    sorular = JSON.parse(raw.trim());
  } catch (e) {
    console.error("Sorular parse edilemedi", e);
  }

  // Kamera Erişimi
  useEffect(() => {
    let stream = null;
    const startCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setKameraAcik(true);
      } catch (err) {
        setKameraHatasi('Mülakata başlamak için kameranıza izin vermeniz zorunludur!');
      }
    };
    startCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  // Süre
  useEffect(() => {
    if (!kameraAcik) return;
    
    const interval = setInterval(() => {
      setKalanSaniye(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          if (submitRef.current) submitRef.current("Süreniz doldu! Mülakatınız otomatik olarak sonlandırıldı.");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [kameraAcik]);

  // Tab değiştirme (Kopya Kontrolü)
  useEffect(() => {
    if (!kameraAcik) return;

    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (submitRef.current) submitRef.current("Mülakat sırasında sekme değiştirdiğiniz tespit edildi! Mülakatınız güvenlik nedeniyle sonlandırıldı.");
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [kameraAcik]);

  // Yüz Algılama (Birden fazla kişi kontrolü)
  useEffect(() => {
    if (!kameraAcik) return;
    
    let isDetecting = true;
    let detectionInterval;

    const startFaceDetection = async () => {
        try {
            if (!window.faceapi) {
                const script = document.createElement('script');
                script.src = "https://cdn.jsdelivr.net/npm/face-api.js@0.22.2/dist/face-api.min.js";
                document.body.appendChild(script);
                await new Promise(resolve => script.onload = resolve);
            }
            
            // Yüz algılama modellerini yükle
            await window.faceapi.nets.tinyFaceDetector.loadFromUri('https://cdn.jsdelivr.net/gh/justadudewhohacks/face-api.js@master/weights');
            
            detectionInterval = setInterval(async () => {
                if (!isDetecting || !videoRef.current) return;
                try {
                    const detections = await window.faceapi.detectAllFaces(
                        videoRef.current, 
                        new window.faceapi.TinyFaceDetectorOptions()
                    );
                    
                    if (detections.length > 1) {
                        if (submitRef.current) {
                            submitRef.current("Mülakat sırasında kamerada birden fazla kişi tespit edildi! Mülakatınız güvenlik nedeniyle sonlandırıldı.");
                            isDetecting = false;
                        }
                    }
                } catch (e) {
                    console.error("Yüz algılama hatası:", e);
                }
            }, 2000);
        } catch (err) {
            console.error("Face API yüklenemedi:", err);
        }
    };

    startFaceDetection();

    return () => {
        isDetecting = false;
        if (detectionInterval) clearInterval(detectionInterval);
    };
  }, [kameraAcik]);

  const handleSubmit = async (zorunluMesaj = null) => {
    if (!zorunluMesaj) {
      if (Object.keys(cevaplar).length < sorular.length || Object.values(cevaplar).some(c => c.trim() === '')) {
        setError('Lütfen tüm soruları cevaplayın.');
        return;
      }
    }

    setLoading(true);
    setError(zorunluMesaj || '');

    try {
      const cevapArray = sorular.map((_, index) => cevaplar[index] || 'Cevaplanmadı/Süre Bitti');
      
      // Eger kural ihlali ile sonlandıysa, sisteme not dussun.
      if (zorunluMesaj) {
         cevapArray.push(`SİSTEM NOTU: ${zorunluMesaj}`);
      }

      await api.post(`/YapayZeka/cevapla/${basvuru.id}`, { cevaplar: cevapArray });
      
      if (zorunluMesaj) {
         alert(zorunluMesaj);
      }
      onComplete();
    } catch (err) {
      setError('Cevaplar gönderilirken bir hata oluştu.');
      setLoading(false); // only unlock if failed API
    }
  };

  // Referansı güncelle (timer ve event listener içerisinden taze handleSubmit çağırabilmek için)
  useEffect(() => {
    submitRef.current = handleSubmit;
  }, [cevaplar]);

  const formatZaman = (saniye) => {
    const d = Math.floor(saniye / 60);
    const s = saniye % 60;
    return `${d}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-900 overflow-hidden select-none">
      <div className="w-full h-full flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-red-600 to-indigo-800 px-8 py-4 text-white shrink-0 shadow-md flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold flex items-center">
              <span className="w-3 h-3 bg-red-500 rounded-full animate-pulse mr-3"></span>
              Kayıt Altında: AI Mülakat
            </h2>
            <p className="text-gray-200 mt-1 text-sm max-w-3xl">Güvenlik gereği mülakat boyunca sekme değiştirmeniz ve kopyala-yapıştır yapmanız yasaktır. İhlal durumunda mülakatınız iptal edilir.</p>
          </div>
          
          {/* Kamera Feed ve Süre */}
          <div className="flex items-center gap-6">
            <div className="text-right">
                <div className="text-sm text-gray-300 font-bold uppercase tracking-wider">Kalan Süre</div>
                <div className={`text-3xl font-black font-mono ${kalanSaniye < 60 ? 'text-red-400 animate-pulse' : 'text-white'}`}>
                    {formatZaman(kalanSaniye)}
                </div>
            </div>
            <div className="w-32 h-24 bg-black rounded-lg overflow-hidden border-2 border-red-500 relative shadow-[0_0_15px_rgba(239,68,68,0.5)]">
               <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover"></video>
               <div className="absolute bottom-1 right-1 flex items-center gap-1 bg-black/60 px-1.5 py-0.5 rounded text-[10px] font-bold text-white">
                 <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse"></span> REC
               </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto bg-gray-900 p-8">
          {!kameraAcik ? (
            <div className="flex h-full items-center justify-center">
                <div className="bg-red-900/50 p-8 rounded-xl border border-red-700 text-center max-w-md">
                    <svg className="w-16 h-16 text-red-500 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                    <h3 className="text-2xl font-bold text-white mb-2">Kamera İzni Gerekli</h3>
                    <p className="text-red-200">{kameraHatasi || "Mülakata başlayabilmek için tarayıcınızın kamera isteğine onay vermeniz gerekmektedir. Lütfen sayfanın sol üst köşesindeki izin penceresini kontrol edin."}</p>
                </div>
            </div>
          ) : (
            <div className="w-full space-y-8 pb-10">
                {error && (
                <div className="mb-6 bg-red-900/50 text-red-200 p-4 rounded-xl border border-red-700 font-medium flex items-center">
                    <svg className="w-5 h-5 mr-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd"></path></svg>
                    {error}
                </div>
                )}
                
                {sorular.length === 0 ? (
                    <div className="text-center py-10 text-gray-400 font-medium">Soru bulunamadı.</div>
                ) : (
                    sorular.map((soru, index) => (
                    <div key={index} className="bg-gray-800 border border-gray-700 rounded-xl p-8 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex items-start mb-6">
                        <span className="flex-shrink-0 w-10 h-10 rounded-full bg-indigo-900 text-indigo-300 font-black flex items-center justify-center mr-4 mt-0.5 text-lg">
                            {index + 1}
                        </span>
                        <p 
                        className="text-xl font-semibold text-white leading-relaxed select-none"
                        onCopy={(e) => e.preventDefault()} 
                        onContextMenu={(e) => e.preventDefault()}
                        >
                            {soru}
                        </p>
                        </div>
                        <div className="ml-14">
                        <textarea
                            rows="5"
                            className="w-full px-5 py-4 border border-gray-600 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-gray-700 text-white placeholder-gray-400 resize-y transition-shadow text-base"
                            placeholder="Cevabınızı buraya kendi cümlelerinizle yazınız (Kopyala/Yapıştır devre dışıdır)..."
                            value={cevaplar[index] || ''}
                            onChange={(e) => {
                                setCevaplar(prev => ({ ...prev, [index]: e.target.value }));
                            }}
                            onPaste={(e) => {
                                e.preventDefault();
                                alert("Güvenlik ihlali: Kopyala-Yapıştır işlemine izin verilmemektedir!");
                            }}
                            onCopy={(e) => e.preventDefault()}
                            onCut={(e) => e.preventDefault()}
                            onContextMenu={(e) => e.preventDefault()}
                            spellCheck="false"
                            autoComplete="off"
                        ></textarea>
                        </div>
                    </div>
                    ))
                )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="shrink-0 px-8 py-5 border-t border-gray-700 bg-gray-800">
          <div className="w-full flex justify-end items-center">
            {kameraAcik && (
              <button
                  onClick={() => handleSubmit(null)}
                  disabled={loading}
                  className={`px-10 py-3 rounded-xl font-bold text-lg text-white shadow-md transition-all ${
                  loading 
                      ? 'bg-indigo-400 cursor-not-allowed' 
                      : 'bg-indigo-600 hover:bg-indigo-700 hover:-translate-y-0.5'
                  }`}
              >
                  {loading ? 'Gönderiliyor...' : 'Mülakatı Tamamla'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AiMulakatModal;
