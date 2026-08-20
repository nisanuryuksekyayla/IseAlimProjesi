using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace IseAlim.API.Controllers
{
    [Authorize] // Sınıf genelini yetkili işlemlere kapatıyoruz
    [Route("api/[controller]")]
    [ApiController]
    public class DosyaController : ControllerBase
    {
        private readonly IWebHostEnvironment _environment;

        public DosyaController(IWebHostEnvironment environment)
        {
            _environment = environment;
        }

        // DİKKAT: Adayların CV yükleyebilmesi için burası herkese açık olmalı
        [AllowAnonymous]
        [HttpPost("cv-yukle")]
        public async Task<IActionResult> CvYukle(IFormFile dosya)
        {
            if (dosya == null || dosya.Length == 0)
            {
                return BadRequest("Lütfen bir dosya seçin.");
            }

            // Sadece PDF veya Word dosyalarına izin ver (Güvenlik için çok önemli!)
            var allowedExtensions = new[] { ".pdf", ".doc", ".docx" };
            var extension = Path.GetExtension(dosya.FileName).ToLower();

            if (!allowedExtensions.Contains(extension))
            {
                return BadRequest("Sadece PDF veya Word (.doc, .docx) dosyaları yüklenebilir.");
            }

            try
            {
                var uploadsFolder = Path.Combine(_environment.WebRootPath ?? Path.Combine(Directory.GetCurrentDirectory(), "wwwroot"), "uploads");

                if (!Directory.Exists(uploadsFolder))
                {
                    Directory.CreateDirectory(uploadsFolder);
                }

                var uniqueFileName = Guid.NewGuid().ToString() + extension;
                var filePath = Path.Combine(uploadsFolder, uniqueFileName);

                using (var fileStream = new FileStream(filePath, FileMode.Create))
                {
                    await dosya.CopyToAsync(fileStream);
                }

                return Ok(new { mesaj = "Dosya başarıyla yüklendi.", dosyaAdi = uniqueFileName });
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Dosya yüklenirken bir hata oluştu: {ex.Message}");
            }
        }
    }
}