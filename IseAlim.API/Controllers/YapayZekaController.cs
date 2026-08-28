using System;
using System.IO;
using System.Linq;
using System.Text.Json;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using IseAlim.API.Models;
using IseAlim.API.Services;
using Microsoft.AspNetCore.Hosting;

namespace IseAlim.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public partial class YapayZekaController : ControllerBase
    {
        private readonly IseAlimDbContext _context;
        private readonly GeminiAiService _aiService;
        private readonly IWebHostEnvironment _env;

        public YapayZekaController(IseAlimDbContext context, GeminiAiService aiService, IWebHostEnvironment env)
        {
            _context = context;
            _aiService = aiService;
            _env = env;
        }

        private async Task<(byte[] bytes, string mimeType, string debugMsg)> GetCvFileAsync(Basvurular basvuru)
        {
            var webRoot = _env.WebRootPath ?? Path.Combine(_env.ContentRootPath, "wwwroot");
            var searchDirs = new[]
            {
                Path.Combine(webRoot, "uploads"),
                Path.Combine(webRoot, "cvler")
            };

            // 1) İlk önce AdayCvs tablosundaki tam yolu dene (en güvenilir kaynak)
            var adayCv = await _context.AdayCvs
                .Where(c => c.AdayKullaniciId == basvuru.AdayId)
                .OrderByDescending(c => c.VarsayilanMi)
                .ThenByDescending(c => c.YuklemeTarihi)
                .FirstOrDefaultAsync();

            if (adayCv != null && !string.IsNullOrEmpty(adayCv.DosyaYolu))
            {
                // AdayCvs yolu: "Uploads\Cvler\GUID_dosya.pdf" formatında
                // Önce ContentRoot + yol olarak dene
                var directPath = Path.Combine(_env.ContentRootPath, adayCv.DosyaYolu.TrimStart('/', '\\'));
                if (System.IO.File.Exists(directPath))
                    return (await System.IO.File.ReadAllBytesAsync(directPath), GetMimeType(directPath), "AdayCvs direkt yol ile bulundu");

                // wwwroot + yol olarak dene
                var wwwPath = Path.Combine(webRoot, adayCv.DosyaYolu.TrimStart('/', '\\'));
                if (System.IO.File.Exists(wwwPath))
                    return (await System.IO.File.ReadAllBytesAsync(wwwPath), GetMimeType(wwwPath), "AdayCvs wwwroot yol ile bulundu");

                // Sadece dosya adıyla tüm klasörlerde ara
                var adayCvFileName = Path.GetFileName(adayCv.DosyaYolu);
                foreach (var dir in searchDirs)
                {
                    if (!Directory.Exists(dir)) continue;
                    var found = Directory.GetFiles(dir, adayCvFileName);
                    if (found.Length > 0)
                        return (await System.IO.File.ReadAllBytesAsync(found[0]), GetMimeType(found[0]), $"AdayCvs dosya adı ile {dir} içinde bulundu");
                }
            }

            // 2) Basvuru.CvYolu veya Aday.CvDosyaYolu ile dene
            var aday = await _context.Adaylar.FirstOrDefaultAsync(a => a.Id == basvuru.AdayId);
            var cvPath = basvuru.CvYolu ?? aday?.CvDosyaYolu;

            if (!string.IsNullOrEmpty(cvPath) && cvPath != "path")
            {
                // Direkt yol dene
                var directPath = Path.Combine(_env.ContentRootPath, cvPath.TrimStart('/', '\\'));
                if (System.IO.File.Exists(directPath))
                    return (await System.IO.File.ReadAllBytesAsync(directPath), GetMimeType(directPath), "CvYolu direkt yol ile bulundu");

                var wwwPath = Path.Combine(webRoot, cvPath.TrimStart('/', '\\'));
                if (System.IO.File.Exists(wwwPath))
                    return (await System.IO.File.ReadAllBytesAsync(wwwPath), GetMimeType(wwwPath), "CvYolu wwwroot ile bulundu");

                // Dosya adı olarak tüm klasörlerde ara (UUID prefix ile kaydedilmiş olabilir)
                var bareFileName = Path.GetFileName(cvPath);
                foreach (var dir in searchDirs)
                {
                    if (!Directory.Exists(dir)) continue;
                    // Tam eşleşme
                    var exactMatch = Path.Combine(dir, bareFileName);
                    if (System.IO.File.Exists(exactMatch))
                        return (await System.IO.File.ReadAllBytesAsync(exactMatch), GetMimeType(exactMatch), $"CvYolu tam eşleşme ile {dir} içinde bulundu");
                    // UUID prefix ile eşleşme (*_dosyaadi.pdf)
                    var wildcardMatch = Directory.GetFiles(dir, $"*_{bareFileName}");
                    if (wildcardMatch.Length > 0)
                        return (await System.IO.File.ReadAllBytesAsync(wildcardMatch[0]), GetMimeType(wildcardMatch[0]), $"CvYolu wildcard ile {dir} içinde bulundu");
                    // Daha geniş arama (*dosyaadi*)
                    var nameWithoutExt = Path.GetFileNameWithoutExtension(bareFileName);
                    var ext = Path.GetExtension(bareFileName);
                    var broadMatch = Directory.GetFiles(dir, $"*{nameWithoutExt}*{ext}");
                    if (broadMatch.Length > 0)
                        return (await System.IO.File.ReadAllBytesAsync(broadMatch[0]), GetMimeType(broadMatch[0]), $"CvYolu geniş arama ile {dir} içinde bulundu");
                }
            }

            return (null, null, $"CV bulunamadı. CvYolu={cvPath}, AdayCvs.DosyaYolu={adayCv?.DosyaYolu}, AdayId={basvuru.AdayId}");
        }

        private string GetMimeType(string filePath)
        {
            if (filePath.EndsWith(".docx", StringComparison.OrdinalIgnoreCase))
                return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
            if (filePath.EndsWith(".doc", StringComparison.OrdinalIgnoreCase))
                return "application/msword";
            return "application/pdf";
        }

        [HttpPost("mulakat-ata/{basvuruId}")]
        public async Task<IActionResult> MulakatAta(int basvuruId)
        {
            try
            {
                var basvuru = await _context.Basvurular
                    .Include(b => b.Ilan)
                    .FirstOrDefaultAsync(b => b.Id == basvuruId);

                if (basvuru == null)
                    return NotFound(new { mesaj = "Başvuru bulunamadı." });

                if (basvuru.Ilan == null)
                    return BadRequest(new { mesaj = "İlan bilgisi bulunamadı." });

                var (cvBytes, mimeType, debugMsg) = await GetCvFileAsync(basvuru);

                if (cvBytes == null)
                    return BadRequest(new { mesaj = $"Adaya ait CV dosyası bulunamadı. Detay: {debugMsg}" });

                var sorular = await _aiService.SorulariUretAsync(
                    basvuru.Ilan.Baslik,
                    basvuru.Ilan.Gereksinimler ?? basvuru.Ilan.Aciklama,
                    cvBytes,
                    mimeType
                );

                basvuru.AiSorular = JsonSerializer.Serialize(sorular);
                basvuru.AiDurum = "Atandı";

                await _context.SaveChangesAsync();

                return Ok(new
                {
                    mesaj = "Yapay Zeka mülakat soruları başarıyla üretildi ve atandı.",
                    sorular = sorular
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { mesaj = $"Mülakat atama sırasında bir hata oluştu: {ex.Message}" });
            }
        }

        public class CevaplaRequest
        {
            public string[] Cevaplar { get; set; }
        }

        [HttpPost("cevapla/{basvuruId}")]
        public async Task<IActionResult> Cevapla(int basvuruId, [FromBody] CevaplaRequest request)
        {
            try
            {
                var basvuru = await _context.Basvurular
                    .Include(b => b.Ilan)
                    .FirstOrDefaultAsync(b => b.Id == basvuruId);

                if (basvuru == null)
                    return NotFound(new { mesaj = "Başvuru bulunamadı." });

                if (string.IsNullOrEmpty(basvuru.AiSorular))
                    return BadRequest(new { mesaj = "Bu başvuruya ait atanmış bir mülakat bulunmamaktadır." });

                basvuru.AiAdayCevaplari = JsonSerializer.Serialize(request.Cevaplar);

                var (cvBytes, mimeType, debugMsg) = await GetCvFileAsync(basvuru);

                var aiSonucu = await _aiService.SonDegerlendirmeYapAsync(
                    basvuru.Ilan.Baslik,
                    basvuru.Ilan.Gereksinimler ?? basvuru.Ilan.Aciklama,
                    cvBytes,
                    mimeType,
                    basvuru.AiSorular,
                    basvuru.AiAdayCevaplari
                );

                basvuru.AiPuan = aiSonucu.Puan;
                basvuru.AiDegerlendirme = aiSonucu.Degerlendirme;
                basvuru.AiDurum = "Tamamlandı";

                await _context.SaveChangesAsync();

                return Ok(new
                {
                    mesaj = "Mülakat başarıyla tamamlandı ve değerlendirildi.",
                    puan = basvuru.AiPuan,
                    degerlendirme = basvuru.AiDegerlendirme
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { mesaj = $"Cevaplama sırasında bir hata oluştu: {ex.Message}" });
            }
        }

        [HttpPost("on-eleme/{basvuruId}")]
        public async Task<IActionResult> CvOnElemeYap(int basvuruId)
        {
            try
            {
                var basvuru = await _context.Basvurular
                    .Include(b => b.Ilan)
                    .FirstOrDefaultAsync(b => b.Id == basvuruId);

                if (basvuru == null)
                    return NotFound(new { mesaj = "Başvuru bulunamadı." });

                if (basvuru.Ilan == null)
                    return BadRequest(new { mesaj = "Bu başvuruya ait ilan bilgisi eksik." });

                var cvData = await GetCvFileAsync(basvuru);
                if (cvData.bytes == null)
                    return NotFound(new { mesaj = "Adayın CV dosyası bulunamadı.", detay = cvData.debugMsg });

                // AI Service Çağrısı
                var aiSonucu = await _aiService.CvOnElemeYapAsync(
                    basvuru.Ilan.Baslik ?? "Belirtilmemiş",
                    basvuru.Ilan.Gereksinimler ?? "Belirtilmemiş",
                    cvData.bytes,
                    cvData.mimeType);

                // Sonuçları kaydet
                basvuru.AiOnElemeUygunMu = aiSonucu.UygunMu;
                basvuru.AiOnElemeRaporu = aiSonucu.Rapor;
                basvuru.CvPuan = aiSonucu.Puan;

                await _context.SaveChangesAsync();

                return Ok(new
                {
                    mesaj = "Ön eleme başarıyla tamamlandı.",
                    uygunMu = basvuru.AiOnElemeUygunMu,
                    rapor = basvuru.AiOnElemeRaporu,
                    puan = basvuru.CvPuan
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { mesaj = $"Ön eleme sırasında bir hata oluştu: {ex.Message}" });
            }
        }
    }
}
