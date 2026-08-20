const { createProxyMiddleware } = require('http-proxy-middleware');

module.exports = function(app) {
  app.use(
    '/api',
    createProxyMiddleware({
      target: 'https://localhost:7198', // Backend adresi
      changeOrigin: true,
      secure: false,  // Sertifika kontrolü devre dışı bırakılır
      logLevel: 'debug',
    })
  );
};
