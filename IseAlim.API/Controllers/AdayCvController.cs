using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System;
using System.IO;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;
using IseAlim.API.Models;
using UglyToad.PdfPig;
using System.Text;

namespace IseAlim.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class AdayCvController : ControllerBase
    {
        private readonly IseAlimDbContext _context;

        public AdayCvController(IseAlimDbContext context)
        {
            _context = context;
        }

        // POST: api/AdayCv/yukle
        [HttpPost("yukle")]
        public async Task<IActionResult> CvYukle(IFormFile dosya)
        {
            if (dosya == null || dosya.Length == 0)
                return BadRequest("Lütfen geçerli bir dosya yükleyin.");

            // Token'dan giriş yapan aday ID'sini alalım
            var adayIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? User.FindFirst("nameid")?.Value;
            if (adayIdClaim == null) return Unauthorized(new { message = "Token içinde aday ID bulunamadı." });
            int adayId = int.Parse(adayIdClaim);

            // Dosyayı sunucuda "Uploads/Cvler" klasörüne kaydedelim
            var uploadsKlasoru = Path.Combine(Directory.GetCurrentDirectory(), "Uploads", "Cvler");
            if (!Directory.Exists(uploadsKlasoru)) Directory.CreateDirectory(uploadsKlasoru);

            var dosyaAdi = $"{Guid.NewGuid()}_{Path.GetFileName(dosya.FileName)}";
            var dosyaYolu = Path.Combine(uploadsKlasoru, dosyaAdi);

            using (var stream = new FileStream(dosyaYolu, FileMode.Create))
            {
                await dosya.CopyToAsync(stream);
            }

            // Eğer adayın hiç CV'si yoksa ilk yüklediği varsayılan olsun
            bool ilkMi = !await _context.AdayCvs.AnyAsync(c => c.AdayKullaniciId == adayId);

            // PDF METNİ ÇIKARTMA (ARAMA VE AI İÇİN)
            string pdfMetni = null;
            if (dosya.FileName.EndsWith(".pdf", StringComparison.OrdinalIgnoreCase))
            {
                try
                {
                    using (var pdf = PdfDocument.Open(dosyaYolu))
                    {
                        var sb = new StringBuilder();
                        foreach (var page in pdf.GetPages())
                        {
                            sb.AppendLine(page.Text);
                        }
                        pdfMetni = sb.ToString();
                    }
                }
                catch (Exception ex)
                {
                    Console.WriteLine("PDF okuma hatası: " + ex.Message);
                }
            }

            var yeniCv = new AdayCv
            {
                AdayKullaniciId = adayId,
                DosyaAdi = dosya.FileName,
                DosyaYolu = Path.Combine("Uploads", "Cvler", dosyaAdi),
                VarsayilanMi = ilkMi,
                CvMetni = pdfMetni
            };

            _context.AdayCvs.Add(yeniCv);
            await _context.SaveChangesAsync();

            return Ok(new { Mesaj = "CV başarıyla yüklendi.", cvId = yeniCv.Id });
        }

        // GET: api/AdayCv/listem
        [HttpGet("listem")]
        public async Task<IActionResult> GetCvlerim()
        {
            var adayIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? User.FindFirst("nameid")?.Value;
            if (adayIdClaim == null) return Unauthorized(new { message = "Token içinde aday ID bulunamadı." });
            int adayId = int.Parse(adayIdClaim);

            var cvler = await _context.AdayCvs
                .Where(c => c.AdayKullaniciId == adayId)
                .ToListAsync();

            return Ok(cvler);
        }

        // DELETE: api/AdayCv/sil/{id}
        [HttpDelete("sil/{id}")]
        public async Task<IActionResult> CvSil(int id)
        {
            var adayIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? User.FindFirst("nameid")?.Value;
            if (adayIdClaim == null) return Unauthorized(new { message = "Token içinde aday ID bulunamadı." });
            int adayId = int.Parse(adayIdClaim);

            var cv = await _context.AdayCvs.FirstOrDefaultAsync(c => c.Id == id && c.AdayKullaniciId == adayId);
            if (cv == null)
                return NotFound(new { message = "CV bulunamadı veya size ait değil." });

            // Fiziksel dosyayı sil
            var fullPath = Path.Combine(Directory.GetCurrentDirectory(), cv.DosyaYolu ?? "");
            if (System.IO.File.Exists(fullPath))
                System.IO.File.Delete(fullPath);

            _context.AdayCvs.Remove(cv);
            await _context.SaveChangesAsync();

            return Ok(new { message = "CV başarıyla silindi." });
        }

        // PUT: api/AdayCv/aktif-yap/{id}
        [HttpPut("aktif-yap/{id}")]
        public async Task<IActionResult> AktifCvYap(int id)
        {
            var adayIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? User.FindFirst("nameid")?.Value;
            if (adayIdClaim == null) return Unauthorized(new { message = "Token içinde aday ID bulunamadı." });
            int adayId = int.Parse(adayIdClaim);

            var cv = await _context.AdayCvs.FirstOrDefaultAsync(c => c.Id == id && c.AdayKullaniciId == adayId);
            if (cv == null)
                return NotFound(new { message = "CV bulunamadı veya size ait değil." });

            // Önce adayın diğer tüm CV'lerini varsayılan değil yap
            var digerCvler = await _context.AdayCvs.Where(c => c.AdayKullaniciId == adayId).ToListAsync();
            foreach (var digerCv in digerCvler)
            {
                digerCv.VarsayilanMi = false;
            }

            // Seçilen CV'yi varsayılan yap
            cv.VarsayilanMi = true;
            await _context.SaveChangesAsync();

            return Ok(new { message = "CV başarıyla aktif hale getirildi." });
        }
    }
}