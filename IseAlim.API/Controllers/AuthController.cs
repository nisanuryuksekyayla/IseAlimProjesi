using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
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

namespace IseAlim.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly IseAlimDbContext _context;
        private readonly IConfiguration _configuration;

        public AuthController(IseAlimDbContext context, IConfiguration configuration)
        {
            _context = context;
            _configuration = configuration;
        }

        // POST: api/Auth/register
        [AllowAnonymous]
        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] AdayRegisterDto request)
        {
            // E-posta adresi daha önce kullanılmış mı kontrolü
            if (await _context.AdayKullanicilar.AnyAsync(a => a.Eposta == request.Eposta))
            {
                return BadRequest("Bu e-posta adresi sistemde zaten kayıtlı.");
            }

            var yeniAday = new AdayKullanici
            {
                AdSoyad = request.AdSoyad,
                Eposta = request.Eposta,
                // Gelen şifreyi açık metin olarak değil, hash'leyerek kaydediyoruz
                SifreHash = HashPassword(request.Sifre),
                KayitTarihi = DateTime.UtcNow
            };

            _context.AdayKullanicilar.Add(yeniAday);
            await _context.SaveChangesAsync();

            return Ok(new { Mesaj = "Kayıt işlemi başarıyla tamamlandı. Artık giriş yapabilirsiniz." });
        }

        // POST: api/Auth/login
        [AllowAnonymous]
        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] AdayLoginDto request)
        {
            // Veritabanında kullanıcıyı e-posta adresiyle arıyoruz
            var aday = await _context.AdayKullanicilar.FirstOrDefaultAsync(a => a.Eposta == request.Eposta);

            if (aday == null)
            {
                return BadRequest("Bu e-posta adresine ait bir kullanıcı bulunamadı.");
            }

            // Girilen şifrenin hash'i ile veritabanındaki hash eşleşiyor mu?
            if (aday.SifreHash != HashPassword(request.Sifre))
            {
                return BadRequest("Hatalı şifre girdiniz.");
            }

            // Şifre doğruysa adaya özel bir giriş anahtarı (Token) oluşturuyoruz
            string token = CreateToken(aday);

            return Ok(new
            {
                Token = token,
                AdSoyad = aday.AdSoyad,
                Mesaj = "Giriş başarılı."
            });
        }

        // Şifreleri güvenli hale getiren Hashing Metodu
        private string HashPassword(string password)
        {
            using (var sha256 = SHA256.Create())
            {
                // Ekstra güvenlik için basit bir tuzlama (salting) ekliyoruz
                var hashedBytes = sha256.ComputeHash(Encoding.UTF8.GetBytes(password + "KariyerIseAlimGizliAnahtar123!"));
                return BitConverter.ToString(hashedBytes).Replace("-", "").ToLower();
            }
        }

        // Başarılı giriş sonrası React'e gönderilecek Token'ı üreten Metot
        private string CreateToken(AdayKullanici user)
        {
            List<Claim> claims = new List<Claim>
            {
                new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                new Claim(ClaimTypes.Name, user.AdSoyad),
                new Claim(ClaimTypes.Email, user.Eposta),
                new Claim(ClaimTypes.Role, "Aday")
            };

            // Program.cs'de belirlediğimiz veya varsayılan bir anahtar
            var keyStr = _configuration.GetSection("Jwt:Key").Value ?? "IseAlimProjesiIcinCokGizliVeUzunBirAnahtarKelimesi123456";
            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(keyStr));

            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha512Signature);

            var token = new JwtSecurityToken(
                claims: claims,
                expires: DateTime.Now.AddDays(7), // Token 7 gün geçerli olsun
                signingCredentials: creds
            );

            var jwt = new JwtSecurityTokenHandler().WriteToken(token);
            return jwt;
        }
    }

    // --- DTO (Data Transfer Object) SINIFLARI ---
    // Frontend'den gelen form verilerini karşılamak için kullanıyoruz

    public class AdayRegisterDto
    {
        public string AdSoyad { get; set; }
        public string Eposta { get; set; }
        public string Sifre { get; set; }
    }

    public class AdayLoginDto
    {
        public string Eposta { get; set; }
        public string Sifre { get; set; }
    }
}