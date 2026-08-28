using Microsoft.AspNetCore.Http;
using System.Diagnostics;
using IseAlim.API.Models;

namespace IseAlim.API.Middlewares
{
    public class PerformanceMiddleware
    {
        private readonly RequestDelegate _next;
        private readonly ILogger<PerformanceMiddleware> _logger;
        // Grafana için kritik süre sınırı (örneğin 2000 ms = 2 saniye)
        private const int CRITICAL_DURATION_MS = 2000;

        public PerformanceMiddleware(RequestDelegate next, ILogger<PerformanceMiddleware> logger)
        {
            _next = next;
            _logger = logger;
        }

        public async Task InvokeAsync(HttpContext context, IseAlimDbContext dbContext)
        {
            var watch = Stopwatch.StartNew();

            await _next(context); // İsteği çalıştır

            watch.Stop();
            var islemSuresi = watch.ElapsedMilliseconds;

            // Eğer işlem çok uzun sürdüyse (örneğin 2 saniye), Grafana Alert altyapısı için Log at!
            if (islemSuresi >= CRITICAL_DURATION_MS)
            {
                var method = context.Request.Method;
                var path = context.Request.Path;
                var uyariMesaji = $"[GRAFANA ALERT: SLOW_REQUEST] Yavaş işlem tespit edildi! Yol: {method} {path} - Süre: {islemSuresi}ms";

                // 1. Konsola yazdır (Grafana Loki vb. okuyabilir)
                _logger.LogWarning(uyariMesaji);

                // 2. Veritabanına kaydet (Eski UI üzerinden izlemek için)
                var log = new SystemLog
                {
                    Level = "Warning",
                    Timestamp = DateTime.UtcNow,
                    RequestPath = path,
                    HttpMethod = method,
                    StatusCode = context.Response.StatusCode,
                    Message = uyariMesaji
                };

                dbContext.SystemLogs.Add(log);
                await dbContext.SaveChangesAsync();
            }
        }
    }
}
