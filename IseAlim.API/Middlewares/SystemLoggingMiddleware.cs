using IseAlim.API.Models;
using Microsoft.AspNetCore.Http;
using System;
using System.Diagnostics;
using System.Threading.Tasks;

namespace IseAlim.API.Middlewares
{
    public class SystemLoggingMiddleware
    {
        private readonly RequestDelegate _next;

        public SystemLoggingMiddleware(RequestDelegate next)
        {
            _next = next;
        }

        public async Task InvokeAsync(HttpContext context, IseAlimDbContext dbContext)
        {
            var sw = Stopwatch.StartNew();
            
            try
            {
                await _next(context);
                sw.Stop();
                
                var path = context.Request.Path.Value?.ToLower();
                if (context.Request.Method == "OPTIONS" || 
                    (path != null && (path.Contains("swagger") || path.Contains("/api/systemlog"))))
                {
                    return;
                }

                var statusCode = context.Response.StatusCode;
                var level = "Information";
                var actionStr = "Processed request successfully";
                if (statusCode >= 400 && statusCode < 500) 
                {
                    level = "Warning";
                    actionStr = "Client error occurred during request";
                }
                if (statusCode >= 500) 
                {
                    level = "Error";
                    actionStr = "Internal server error occurred";
                }

                var log = new SystemLog
                {
                    Level = level,
                    RequestPath = context.Request.Path,
                    HttpMethod = context.Request.Method,
                    StatusCode = statusCode,
                    Message = $"[SYS] {actionStr}. HTTP {statusCode} ({sw.ElapsedMilliseconds}ms) -> {context.Request.Path}",
                    Timestamp = DateTime.UtcNow,
                    ResponseTimeMs = sw.ElapsedMilliseconds
                };

                dbContext.SystemLogs.Add(log);
                await dbContext.SaveChangesAsync();
            }
            catch (Exception ex)
            {
                sw.Stop();
                var log = new SystemLog
                {
                    Level = "Error",
                    RequestPath = context.Request.Path,
                    HttpMethod = context.Request.Method,
                    StatusCode = 500,
                    Message = $"[CRITICAL_FAILURE] Unhandled exception in {context.Request.Path}: {ex.Message} (Took {sw.ElapsedMilliseconds}ms)",
                    Exception = ex.StackTrace,
                    Timestamp = DateTime.UtcNow,
                    ResponseTimeMs = sw.ElapsedMilliseconds
                };

                dbContext.SystemLogs.Add(log);
                await dbContext.SaveChangesAsync();
                throw;
            }
        }
    }
}
