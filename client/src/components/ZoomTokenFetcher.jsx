import React, { useEffect, useState } from 'react';
import api from '../api';

function ZoomTokenFetcher() {
  const [token, setToken] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    
    const fetchToken = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await api.get('/zoom/token', {
          signal: controller.signal
        });

        setToken(response.data);

      } catch (err) {
        if (err.name !== 'CanceledError' && err.message !== 'canceled') {
          setError(err.response?.data || err.message);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchToken();

    return () => controller.abort();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 p-8 flex items-center justify-center">
      <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-lg">
        <h2 className="text-2xl font-bold text-gray-800 mb-6 border-b pb-4">Zoom Access Token</h2>
        
        {loading && (
          <div className="flex items-center gap-3 text-blue-600 font-semibold p-4 bg-blue-50 rounded-lg">
            <svg className="animate-spin h-5 w-5 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
            Token yükleniyor, lütfen bekleyin...
          </div>
        )}
        
        {error && !loading && (
          <div className="p-4 bg-red-50 text-red-700 border border-red-200 rounded-lg break-words">
            <strong className="font-bold">Hata: </strong> {error}
          </div>
        )}
        
        {token && !loading && !error && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-emerald-600 font-bold p-3 bg-emerald-50 rounded-lg border border-emerald-100">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
              Bağlantı Başarılı!
            </div>
            <div className="relative">
              <pre className="bg-gray-800 text-green-400 p-4 rounded-lg text-sm overflow-x-auto whitespace-pre-wrap break-all shadow-inner border border-gray-700">
                {typeof token === 'object' ? JSON.stringify(token, null, 2) : token}
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ZoomTokenFetcher;
