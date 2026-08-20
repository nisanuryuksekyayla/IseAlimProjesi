using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.ComponentModel.DataAnnotations;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using System;
using System.Collections.Generic;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using System.Threading.Tasks;
using IseAlim.API.Models;
using IseAlim.API.Helpers;
using IseAlim.API.Constants;

namespace IseAlim.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AdminAuthController : ControllerBase
    {
        private readonly IseAlimDbContext _context;
        private readonly IConfiguration _configuration;
        private readonly IEmailService _emailService;

        // Geçici olarak doğrulama kodlarını bellekte (memory) tutuyoruz
        private static readonly Dictionary<string, (string Kod, DateTime GecerlilikSuresi)> _dogrulamaKodlari = new();

        public AdminAuthController(IseAlimDbContext context, IConfiguration configuration, IEmailService emailService)
        {
            _context = context;
            _configuration = configuration;
            _emailService = emailService;
        }

        // 1. ADIM: Yönetici e-posta ve şifre girer, sisteme kod gönderilir
        [AllowAnonymous]
        [HttpPost("login-istek")]
        public async Task<IActionResult> AdminLoginIstek([FromBody] AdminLoginDto request)
        {
            var yoneticiByEposta = await _context.Yoneticiler.FirstOrDefaultAsync(y => y.KullaniciAdi.ToLower() == request.Eposta.ToLower());

            if (yoneticiByEposta == null)
            {
                return BadRequest("Sistemde bu e-posta adresi kayıtlı değil.");
            }

            var hashedSifre = EncryptionHelper.HashPassword(request.Sifre);
            if (yoneticiByEposta.SifreHash != hashedSifre)
            {
                return BadRequest("Girdiğiniz şifre hatalı.");
            }

            if (yoneticiByEposta.SicilNo != request.SicilNo)
            {
                return BadRequest("Girdiğiniz sicil numarası hatalı.");
            }

            var yonetici = yoneticiByEposta;


            // 6 haneli rastgele bir doğrulama kodu üretelim
            Random random = new Random();
            string dogrulamaKodu = random.Next(100000, 999999).ToString();
            
            // GELİŞTİRİCİ İÇİN: Kodu konsola yazdırıyoruz ki e-posta çalışmazsa görülebilsin
            Console.WriteLine($"\n[GÜVENLİK] {request.Eposta} için YENİ DOĞRULAMA KODU: {dogrulamaKodu}\n");

            // Kodun geçerlilik süresi 3 dakika olsun
            _dogrulamaKodlari[request.Eposta] = (dogrulamaKodu, DateTime.UtcNow.AddMinutes(3));

            // E-posta ile kodu yöneticiye gönderelim
            string konu = "İşe Alım Portalı - Yönetici Giriş Doğrulama Kodu";
            string icerik = $@"
                <div style='font-family: Arial, sans-serif; padding: 20px;'>
                    <h2 style='color: #333;'>Yönetici Giriş Talebi</h2>
                    <p>Yönetim paneline giriş yapabilmek için onay kodunuz aşağıdadır:</p>
                    <h1 style='color: #2563eb; letter-spacing: 3px;'>{dogrulamaKodu}</h1>
                    <p style='color: #666; font-size: 12px;'>Bu kod 3 dakika süreyle geçerlidir.</p>
                </div>
            ";

            try
            {
                await _emailService.SendEmailAsync(request.Eposta, konu, icerik);
            }
            catch (Exception ex)
            {
                // return StatusCode(500, new { Mesaj = "E-posta gönderilirken bir hata oluştu.", Hata = ex.Message });
            }

            return Ok(new { Mesaj = "Doğrulama kodu e-posta adresinize gönderildi. Lütfen kontrol edin." });
        }

        // 2. ADIM: E-postaya gelen kod doğrulanır ve JWT Token verilir
        [AllowAnonymous]
        [HttpPost("login-onayla")]
        public IActionResult AdminLoginOnayla([FromBody] AdminKodDogrulaDto request)
        {
            if (!_dogrulamaKodlari.ContainsKey(request.Eposta))
            {
                return BadRequest("Bu e-posta için aktif bir giriş talebi bulunamadı.");
            }

            var kayit = _dogrulamaKodlari[request.Eposta];

            if (kayit.GecerlilikSuresi < DateTime.UtcNow)
            {
                _dogrulamaKodlari.Remove(request.Eposta);
                return BadRequest("Doğrulama kodunun süresi dolmuş. Lütfen tekrar giriş yapın.");
            }

            if (kayit.Kod != request.Kod)
            {
                _dogrulamaKodlari.Remove(request.Eposta); // İptal et
                return BadRequest("Hatalı doğrulama kodu girdiniz. Güvenlik nedeniyle kodunuz iptal edilmiştir. Lütfen yeniden kod talep edin.");
            }

            // Kod doğru! Bellekten temizleyelim
            _dogrulamaKodlari.Remove(request.Eposta);

            // Yönetici için JWT Token üretelim
            string token = CreateAdminToken(request.Eposta);

            return Ok(new
            {
                Token = token,
                Mesaj = "Yönetici girişi başarılı."
            });
        }

        // 3. ADIM (ŞİFRE SIFIRLAMA): Kullanıcı şifremi unuttum der, kod gönderilir
        [AllowAnonymous]
        [HttpPost("sifremi-unuttum-istek")]
        public async Task<IActionResult> SifremiUnuttumIstek([FromBody] AdminSifremiUnuttumIstekDto request)
        {
            var yonetici = await _context.Yoneticiler.FirstOrDefaultAsync(y => y.KullaniciAdi.ToLower() == request.Eposta.ToLower());

            if (yonetici == null)
            {
                // Güvenlik gereği "E-posta bulunamadı" demek yerine genel bir mesaj da verilebilir 
                // ama biz şu an netlik açısından hata dönüyoruz.
                return BadRequest("Sistemde bu e-posta adresi kayıtlı değil.");
            }

            Random random = new Random();
            string dogrulamaKodu = random.Next(100000, 999999).ToString();
            
            // GELİŞTİRİCİ İÇİN: Kodu konsola yazdırıyoruz ki e-posta çalışmazsa görülebilsin
            Console.WriteLine($"\n[GÜVENLİK] {request.Eposta} için ŞİFRE SIFIRLAMA KODU: {dogrulamaKodu}\n");

            // Kodun geçerlilik süresi 10 dakika olsun
            _dogrulamaKodlari[request.Eposta] = (dogrulamaKodu, DateTime.UtcNow.AddMinutes(10));

            // E-posta ile kodu yöneticiye gönderelim
            string konu = "İşe Alım Portalı - Yönetici Şifre Sıfırlama Kodu";
            string icerik = $@"
                <div style='font-family: Arial, sans-serif; padding: 20px;'>
                    <h2 style='color: #333;'>Yönetici Şifre Sıfırlama Talebi</h2>
                    <p>Yönetim paneli şifrenizi sıfırlayabilmek için onay kodunuz aşağıdadır:</p>
                    <h1 style='color: #e11d48; letter-spacing: 3px;'>{dogrulamaKodu}</h1>
                    <p style='color: #666; font-size: 12px;'>Bu kod 10 dakika süreyle geçerlidir.</p>
                </div>
            ";

            try
            {
                await _emailService.SendEmailAsync(request.Eposta, konu, icerik);
            }
            catch (Exception ex)
            {
                // return StatusCode(500, new { Mesaj = "E-posta gönderilirken bir hata oluştu.", Hata = ex.Message });
            }

            return Ok(new { Mesaj = "Şifre sıfırlama kodu e-posta adresinize gönderildi. Lütfen kontrol edin." });
        }

        // 4. ADIM (ŞİFRE SIFIRLAMA): E-postaya gelen kod doğrulanır ve şifre güncellenir
        [AllowAnonymous]
        [HttpPost("sifre-yenile")]
        public async Task<IActionResult> SifreYenile([FromBody] AdminSifreYenileDto request)
        {
            if (!_dogrulamaKodlari.ContainsKey(request.Eposta))
            {
                return BadRequest("Bu e-posta için aktif bir şifre sıfırlama talebi bulunamadı.");
            }

            var kayit = _dogrulamaKodlari[request.Eposta];

            if (kayit.GecerlilikSuresi < DateTime.UtcNow)
            {
                _dogrulamaKodlari.Remove(request.Eposta);
                return BadRequest("Doğrulama kodunun süresi dolmuş. Lütfen tekrar kod isteyin.");
            }

            if (kayit.Kod != request.Kod)
            {
                _dogrulamaKodlari.Remove(request.Eposta); // İptal et
                return BadRequest("Hatalı doğrulama kodu girdiniz. Güvenlik nedeniyle kodunuz iptal edilmiştir. Lütfen yeniden kod talep edin.");
            }

            var yonetici = await _context.Yoneticiler.FirstOrDefaultAsync(y => y.KullaniciAdi.ToLower() == request.Eposta.ToLower());
            if (yonetici == null)
            {
                return BadRequest("Yönetici hesabı bulunamadı.");
            }

            // Kodu ve e-postayı doğruladık, şifreyi değiştirelim
            yonetici.SifreHash = EncryptionHelper.HashPassword(request.YeniSifre);
            await _context.SaveChangesAsync();

            // Kodu bellekten temizleyelim
            _dogrulamaKodlari.Remove(request.Eposta);

            return Ok(new { Mesaj = "Şifreniz başarıyla güncellendi. Yeni şifrenizle giriş yapabilirsiniz." });
        }

    // Removed local HashPassword method. We use EncryptionHelper.HashPassword instead.

        private string CreateAdminToken(string eposta)
        {
            List<Claim> claims = new List<Claim>
            {
                new Claim(ClaimTypes.Name, eposta),
                new Claim(ClaimTypes.Email, eposta),
                new Claim(ClaimTypes.Role, "Yonetici")
            };

            var keyStr = _configuration["Jwt:Key"] ?? "IseAlimProjesiIcinCokGizliVeUzunBirAnahtarKelimesi123456";
            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(keyStr));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha512Signature);

            var token = new JwtSecurityToken(
                claims: claims,
                expires: DateTime.Now.AddHours(10), // Yönetici oturumu 10 saat sürsün
                signingCredentials: creds
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }
    }

    // --- DTO SINIFLARI ---
    public class AdminLoginDto
    {
        [Required(ErrorMessage = AppConstants.ErrorMessages.ZorunluAlan)]
        [EmailAddress(ErrorMessage = AppConstants.ErrorMessages.GecersizEposta)]
        public string Eposta { get; set; }

        [Required(ErrorMessage = AppConstants.ErrorMessages.ZorunluAlan)]
        public string Sifre { get; set; }

        [Required(ErrorMessage = AppConstants.ErrorMessages.ZorunluAlan)]
        public string SicilNo { get; set; }
    }

    public class AdminKodDogrulaDto
    {
        [Required(ErrorMessage = AppConstants.ErrorMessages.ZorunluAlan)]
        [EmailAddress(ErrorMessage = AppConstants.ErrorMessages.GecersizEposta)]
        public string Eposta { get; set; }

        [Required(ErrorMessage = AppConstants.ErrorMessages.ZorunluAlan)]
        public string Kod { get; set; }
    }

    public class AdminSifremiUnuttumIstekDto
    {
        [Required(ErrorMessage = AppConstants.ErrorMessages.ZorunluAlan)]
        [EmailAddress(ErrorMessage = AppConstants.ErrorMessages.GecersizEposta)]
        public string Eposta { get; set; }
    }

    public class AdminSifreYenileDto
    {
        [Required(ErrorMessage = AppConstants.ErrorMessages.ZorunluAlan)]
        [EmailAddress(ErrorMessage = AppConstants.ErrorMessages.GecersizEposta)]
        public string Eposta { get; set; }

        [Required(ErrorMessage = AppConstants.ErrorMessages.ZorunluAlan)]
        public string Kod { get; set; }

        [Required(ErrorMessage = AppConstants.ErrorMessages.ZorunluAlan)]
        public string YeniSifre { get; set; }
    }
}     