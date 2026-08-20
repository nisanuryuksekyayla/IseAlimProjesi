using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using IseAlim.API.Models;
using IseAlim.API.Helpers;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace IseAlim.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class YoneticilerController : ControllerBase
    {
        private readonly IseAlimDbContext _context;
        private readonly IConfiguration _configuration;

        public YoneticilerController(IseAlimDbContext context, IConfiguration configuration)
        {
            _context = context;
            _configuration = configuration;
        }

        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] YoneticiGirisDto model)
        {
            if (string.IsNullOrEmpty(model.Eposta) || string.IsNullOrEmpty(model.Sifre))
            {
                return BadRequest("E-posta ve şifre alanları boş bırakılamaz.");
            }

            if (await _context.Yoneticiler.AnyAsync(y => y.KullaniciAdi.ToLower() == model.Eposta.ToLower()))
            {
                return BadRequest("Bu e-posta adresi (kullanıcı adı) zaten kayıtlı.");
            }

            var yeniYonetici = new Yonetici
            {
                KullaniciAdi = model.Eposta,
                SifreHash = EncryptionHelper.HashPassword(model.Sifre),
                SicilNo = model.SicilNo ?? string.Empty
            };

            _context.Yoneticiler.Add(yeniYonetici);
            await _context.SaveChangesAsync();

            return Ok(new { mesaj = "Yönetici başarıyla kaydedildi." });
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] YoneticiGirisDto model)
        {
            if (string.IsNullOrEmpty(model.Eposta) || string.IsNullOrEmpty(model.Sifre))
            {
                return BadRequest("E-posta veya şifre eksik.");
            }

            // 1. ADIM: Önce sadece e-postayı veritabanında arayalım
            var yonetici = await _context.Yoneticiler.FirstOrDefaultAsync(y => y.KullaniciAdi.ToLower() == model.Eposta.ToLower());

            if (yonetici == null)
            {
                // E-posta yoksa direkt bu hata dönecek
                return Unauthorized("Sistemde bu e-posta adresi bulunamadı. (Kayıt eksik veya hatalı olabilir)");
            }

            // 2. ADIM: E-posta bulunduysa şifreyi kontrol edelim
            var sifreliGiris = EncryptionHelper.HashPassword(model.Sifre);

            if (yonetici.SifreHash != sifreliGiris)
            {
                // E-posta var ama şifre eşleşmiyorsa bu hata dönecek
                return Unauthorized("E-posta doğru fakat şifre hatalı!");
            }

            // JWT Token Üretimi
            var tokenHandler = new JwtSecurityTokenHandler();
            var keyStr = _configuration["Jwt:Key"];

            if (string.IsNullOrEmpty(keyStr))
            {
                return StatusCode(500, "Sunucu yapılandırma hatası (JWT Key eksik).");
            }

            var key = Encoding.UTF8.GetBytes(keyStr);

            var tokenDescriptor = new SecurityTokenDescriptor
            {
                Subject = new ClaimsIdentity(new[] { new Claim(ClaimTypes.Name, yonetici.KullaniciAdi) }),
                Expires = DateTime.UtcNow.AddHours(2),
                Issuer = _configuration["Jwt:Issuer"],
                Audience = _configuration["Jwt:Audience"],
                SigningCredentials = new SigningCredentials(new SymmetricSecurityKey(key), SecurityAlgorithms.HmacSha256Signature)
            };

            var token = tokenHandler.CreateToken(tokenDescriptor);
            var tokenString = tokenHandler.WriteToken(token);

            return Ok(new { mesaj = "Giriş başarılı.", token = tokenString });
        }

        [Authorize(Roles = "Yonetici")]
        [HttpGet("profil")]
        public async Task<IActionResult> GetProfil()
        {
            var eposta = User.Identity?.Name;
            if (string.IsNullOrEmpty(eposta)) return Unauthorized();

            var yonetici = await _context.Yoneticiler.FirstOrDefaultAsync(y => y.KullaniciAdi == eposta);
            if (yonetici == null) return NotFound("Yönetici bulunamadı.");

            return Ok(new
            {
                Eposta = yonetici.KullaniciAdi,
                SicilNo = yonetici.SicilNo
            });
        }

        [Authorize(Roles = "Yonetici")]
        [HttpPut("sifre-degistir")]
        public async Task<IActionResult> SifreDegistir([FromBody] SifreDegistirDto request)
        {
            var eposta = User.Identity?.Name;
            if (string.IsNullOrEmpty(eposta)) return Unauthorized();

            var yonetici = await _context.Yoneticiler.FirstOrDefaultAsync(y => y.KullaniciAdi == eposta);
            if (yonetici == null) return NotFound("Yönetici bulunamadı.");

            var hashedMevcutSifre = EncryptionHelper.HashPassword(request.MevcutSifre);
            if (yonetici.SifreHash != hashedMevcutSifre)
            {
                return BadRequest("Mevcut şifrenizi yanlış girdiniz.");
            }

            yonetici.SifreHash = EncryptionHelper.HashPassword(request.YeniSifre);
            await _context.SaveChangesAsync();

            return Ok(new { mesaj = "Şifreniz başarıyla değiştirildi." });
        }

        [Authorize(Roles = "Yonetici")]
        [HttpDelete("profil-sil")]
        public async Task<IActionResult> ProfilSil()
        {
            var eposta = User.Identity?.Name;
            if (string.IsNullOrEmpty(eposta)) return Unauthorized();

            var yonetici = await _context.Yoneticiler.FirstOrDefaultAsync(y => y.KullaniciAdi == eposta);
            if (yonetici == null) return NotFound("Yönetici bulunamadı.");

            _context.Yoneticiler.Remove(yonetici);
            await _context.SaveChangesAsync();

            return Ok(new { mesaj = "Hesabınız başarıyla silindi." });
        }
    }

    public class YoneticiGirisDto
    {
        public string Eposta { get; set; } = string.Empty;
        public string Sifre { get; set; } = string.Empty;
        public string SicilNo { get; set; } = string.Empty;
    }

    public class SifreDegistirDto
    {
        public string MevcutSifre { get; set; } = string.Empty;
        public string YeniSifre { get; set; } = string.Empty;
    }
}