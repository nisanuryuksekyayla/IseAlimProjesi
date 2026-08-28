import axios from 'axios';

// Backend URL (Dışarıdan girilirse IP'yi, kendi bilgisayarından girilirse Localhost'u kullanır)
const API_BASE_URL = window.location.hostname === 'localhost' 
    ? 'http://localhost:5004/api' 
    : 'http://localhost:5004/api';

const api = axios.create({
    baseURL: API_BASE_URL
});

// Request Interceptor: Her istekte JWT token'ı localStorage'dan alıp Authorization başlığına ekle
api.interceptors.request.use(
    (config) => {
        // Hangi sayfada olduğumuza göre doğru token'ı seçelim
        const isAdminPage = window.location.pathname.startsWith('/admin');
        const token = isAdminPage ? (localStorage.getItem('adminToken') || localStorage.getItem('adayToken')) : (localStorage.getItem('adayToken') || localStorage.getItem('adminToken'));
        
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response Interceptor: 401 Unauthorized hatası gelirse token'ları temizle
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            localStorage.removeItem('adayToken');
            localStorage.removeItem('adayId');
            localStorage.removeItem('adayAdSoyad');
            localStorage.removeItem('adayEmail');
            localStorage.removeItem('adminToken');
            // Kullanıcıyı anasayfaya veya login'e yönlendirebiliriz
            if (window.location.pathname !== '/pozisyonlar') {
                alert("Oturumunuz düştü (401). Lütfen tekrar giriş yapın. \nHata URL: " + error.config?.url);
                window.location.href = '/pozisyonlar';
            }
        }
        return Promise.reject(error);
    }
);

export default api;
