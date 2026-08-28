using IseAlim.API;
using IseAlim.API.Services;
using IseAlim.API.Middlewares;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.Text;

var builder = WebApplication.CreateBuilder(args);

// 1. CORS POLİTİKASI (React uygulamasının API'ye engelsiz istek atabilmesi için)
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowReactApp",
        policy =>
        {
            // Geliştirme için geçici: tüm origin'lere izin verir.
            // production’da sadece React sunucunun adresi yazılmalı (örneğin "http://localhost:5174").
            policy.AllowAnyOrigin()
                  .AllowAnyMethod()
                  .AllowAnyHeader();
        });
});

// 2. TEMEL SERVİSLER
builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.Converters.Add(new System.Text.Json.Serialization.JsonStringEnumConverter());
    });
builder.Services.AddHttpClient<ZoomService>();
builder.Services.AddHttpClient<GeminiAiService>(client =>
{
    client.Timeout = TimeSpan.FromMinutes(5);
});

builder.Services.AddScoped<GoogleCalendarService>();
builder.Services.AddTransient<IseAlim.API.Helpers.IEmailService, IseAlim.API.Helpers.EmailService>();
builder.Services.AddScoped<IseAlim.API.Services.GoogleCalendarService>();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// 3. POSTGRESQL VERİTABANI BAĞLANTISI (Kesinlikle builder.Build() ÖNCESİnde olmalıdır)
builder.Services.AddDbContext<IseAlimDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));

// 4. OAUTH2 VE OPENID CONNECT ENTEGRASYONU YERİNE ÖZEL JWT YAPILANDIRMASI
builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.IncludeErrorDetails = true;
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuerSigningKey = true,
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(builder.Configuration["Jwt:Key"] ?? "SeninCokGizliVeUzunSifrenBurayaGelecekEnAz32KarakterOlmali12345!")),
        ValidateIssuer = false, // Şimdilik kapalı, ileride eklenebilir
        ValidateAudience = false // Şimdilik kapalı, ileride eklenebilir
    };
});

var app = builder.Build();

// 5. HTTP İSTEK BORU HATTI YAPILANDIRMASI
app.UseMiddleware<SystemLoggingMiddleware>();
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}
app.UseCors("AllowReactApp"); 
// app.UseHttpsRedirection();


// CORS middleware’sini HTTPS yönlendirmeden sonra, statik dosyalar ve ana middleware’ler öncesi ekliyoruz.



app.UseStaticFiles(); // Bu wwwroot iÃ§in

// Ayrıca 'Uploads' klasörünü de dışarıya açıyoruz:
var uploadsPath = Path.Combine(Directory.GetCurrentDirectory(), "Uploads");
if (!Directory.Exists(uploadsPath))
{
    Directory.CreateDirectory(uploadsPath);
}

app.UseStaticFiles(new StaticFileOptions
{
    FileProvider = new Microsoft.Extensions.FileProviders.PhysicalFileProvider(uploadsPath),
    RequestPath = "/Uploads"
});
app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();

