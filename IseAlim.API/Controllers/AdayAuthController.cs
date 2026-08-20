using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using IseAlim.API.Models;
using IseAlim.API.Helpers;
using IseAlim.API.Constants;
using System.ComponentModel.DataAnnotations;

namespace IseAlim.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AdayAuthController : ControllerBase
    {
        private readonly IseAlimDbContext _context;
        private readonly IConfiguration _configuration;

        public AdayAuthController(IseAlimDbContext context, IConfiguration configuration)
        {
            _context = context;
            _configuration = configuration;
        }

        // ADAY KAYIT OLMA (REGISTER)
        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] Adaylar yeniAday)
        {
            // E-posta daha önce kullanılmış mı kontrolü
            if (await _context.Adaylar.AnyAsync(a => a.Email == yeniAday.Email))
            {
                return BadRequest("Bu e-posta adresi zaten kullanılıyor.");
            }

            // Şifreyi Hashleyerek kaydediyoruz
            yeniAday.Sifre = EncryptionHelper.HashPassword(yeniAday.Sifre);
            
            _context.Adaylar.Add(yeniAday);
            await _context.SaveChangesAsync();

            return Ok(new { Mesaj = "Kayıt başarıyla oluşturuldu.", Id = yeniAday.Id });
        }

        // ADAY GİRİŞ YAPMA (LOGIN)
        // [FromBody] AdayLoginDto yerine AdayGirisDto yazdık
        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] AdayGirisDto loginBilgileri)
        {
            var hashedSifre = EncryptionHelper.HashPassword(loginBilgileri.Sifre);
            var aday = await _context.Adaylar.FirstOrDefaultAsync(a => a.Email == loginBilgileri.Email && a.Sifre == hashedSifre);

            if (aday == null)
            {
                return Unauthorized("E-posta veya şifre hatalı.");
            }

            // Aday bulunduysa Token oluştur
            var token = CreateToken(aday);

            return Ok(new
            {
                Token = token,
                Mesaj = "Giriş başarılı",
                AdayAdSoyad = aday.AdSoyad,
                AdayId = aday.Id,
                Email = aday.Email
            });
        }

        // TOKEN ÜRETİCİ METOT
        private string CreateToken(Adaylar aday)
        {
            var claims = new List<Claim>
            {
                // AdayCvController'da aradığımız NameIdentifier (Adayın ID'si) buraya ekleniyor
                new Claim(ClaimTypes.NameIdentifier, aday.Id.ToString()),
                new Claim(ClaimTypes.Email, aday.Email),
                new Claim(ClaimTypes.Name, aday.AdSoyad ?? "")
            };

            // appsettings.json'da bulunan gizli anahtarınız
            var keyStr = _configuration["Jwt:Key"] ?? "SeninCokGizliVeUzunSifrenBurayaGelecekEnAz32KarakterOlmali12345!";
            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(keyStr));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256Signature);

            var tokenDescriptor = new SecurityTokenDescriptor
            {
                Subject = new ClaimsIdentity(claims),
                Expires = DateTime.Now.AddDays(1), // Token 1 gün geçerli
                SigningCredentials = creds
            };

            var tokenHandler = new JwtSecurityTokenHandler();
            var token = tokenHandler.CreateToken(tokenDescriptor);

            return tokenHandler.WriteToken(token);
        }

        [Authorize]
        [HttpGet("profil")]
        public async Task<IActionResult> GetProfil()
        {
            var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userIdStr) || !int.TryParse(userIdStr, out int userId))
            {
                return Unauthorized("Oturum bulunamadı.");
            }

            var aday = await _context.Adaylar.FindAsync(userId);
            if (aday == null) return NotFound("Aday bulunamadı.");

            return Ok(new
            {
                aday.Id,
                aday.AdSoyad,
                aday.Email,
                aday.Telefon,
                aday.Universite,
                aday.Bolum,
                aday.CvJson
            });
        }

        [Authorize]
        [HttpPut("profil")]
        public async Task<IActionResult> UpdateProfil([FromBody] AdayProfilGuncelleDto dto)
        {
            var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userIdStr) || !int.TryParse(userIdStr, out int userId))
            {
                return Unauthorized("Oturum bulunamadı.");
            }

            var aday = await _context.Adaylar.FindAsync(userId);
            if (aday == null) return NotFound("Aday bulunamadı.");

            aday.AdSoyad = dto.AdSoyad;
            aday.Telefon = dto.Telefon;
            aday.Universite = dto.Universite;
            aday.Bolum = dto.Bolum;

            await _context.SaveChangesAsync();
            return Ok(new { Mesaj = "Profil güncellendi." });
        }

        [Authorize]
        [HttpDelete("profil")]
        public async Task<IActionResult> DeleteProfil()
        {
            var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userIdStr) || !int.TryParse(userIdStr, out int userId))
            {
                return Unauthorized("Oturum bulunamadı.");
            }

            var aday = await _context.Adaylar.Include(a => a.Basvurulars).FirstOrDefaultAsync(a => a.Id == userId);
            if (aday == null) return NotFound("Aday bulunamadı.");

            _context.Adaylar.Remove(aday);
            await _context.SaveChangesAsync();
            return Ok(new { Mesaj = "Hesabınız başarıyla silindi." });
        }
        
        [Authorize]
        [HttpPut("profil/cv")]
        public async Task<IActionResult> UpdateCvJson([FromBody] AdayCvJsonDto dto)
        {
            var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userIdStr) || !int.TryParse(userIdStr, out int userId))
            {
                return Unauthorized("Oturum bulunamadı.");
            }

            var aday = await _context.Adaylar.FindAsync(userId);
            if (aday == null) return NotFound("Aday bulunamadı.");

            aday.CvJson = dto.CvJson;
            await _context.SaveChangesAsync();

            return Ok(new { Mesaj = "CV başarıyla kaydedildi." });
        }
    }

    public class AdayProfilGuncelleDto
    {
        public string AdSoyad { get; set; }
        public string Telefon { get; set; }
        public string Universite { get; set; }
        public string Bolum { get; set; }
    }

    public class AdayCvJsonDto
    {
        public string CvJson { get; set; }
    }

    // Giriş yaparken sadece Eposta ve Şifre almak için küçük bir DTO sınıfı
    // İsmini AdayGirisDto olarak değiştirdik
    public class AdayGirisDto
    {
        [Required(ErrorMessage = AppConstants.ErrorMessages.ZorunluAlan)]
        [EmailAddress(ErrorMessage = AppConstants.ErrorMessages.GecersizEposta)]
        public string Email { get; set; }

        [Required(ErrorMessage = AppConstants.ErrorMessages.ZorunluAlan)]
        public string Sifre { get; set; }
    }
}