const { createProxyMiddleware } = require('http-proxy-middleware');

module.exports = function(app) {
  app.use(
    '/api',
    createProxyMiddleware({
      target: 'http://192.168.1.57:5004', // Backend adresi
      changeOrigin: true,
      secure: false,  // Sertifika kontrolü devre dışı bırakılır
      logLevel: 'debug',
    })
  );
};
