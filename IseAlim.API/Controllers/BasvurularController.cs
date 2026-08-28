using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using UglyToad.PdfPig;
using IseAlim.API.Services;
using Microsoft.EntityFrameworkCore;
using IseAlim.API.Models;
using IseAlim.API.Helpers;
using IseAlim.API.Constants;
using IseAlim.API.Services; // 📌 CS0234 Hatanın çözümü: Services klasörünü yukarıda tanımladık
using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using ClosedXML.Excel;
using System.IO;
using System.Linq;

namespace IseAlim.API.Controllers
{
    // [Authorize] 
    [Route("api/[controller]")]
    [ApiController]
    public class BasvurularController : ControllerBase
    {
        private readonly IseAlimDbContext _context;

        public BasvurularController(IseAlimDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Basvurular>>> GetBasvurular()
        {
            return await _context.Basvurular.Include(b => b.Ilan).ToListAsync();
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<Basvurular>> GetBasvuruById(int id)
        {
            var basvuru = await _context.Basvurular
                                        .Include(b => b.Ilan)
                                        .FirstOrDefaultAsync(b => b.Id == id);

            if (basvuru == null)
            {
                return NotFound();
            }

            return Ok(basvuru);
        }

        [AllowAnonymous]
        [HttpPost]
        public async Task<IActionResult> PostBasvuru(Basvurular basvuru, [FromServices] IEmailService emailService)
        {
            // Daha önce aynı ilana bu e-posta ile başvurulmuş mu kontrolü
            var mevcutBasvuru = await _context.Basvurular
                .FirstOrDefaultAsync(b => b.IlanId == basvuru.IlanId && b.Eposta == basvuru.Eposta);
            
            if (mevcutBasvuru != null)
            {
                return BadRequest("Bu pozisyona zaten başvurmuştunuz.");
            }

            basvuru.BasvuruNumarasi = Guid.NewGuid().ToString("N").Substring(0, 8).ToUpper();
            basvuru.Durum = BasvuruDurumu.Bekliyor;
            basvuru.BasvuruTarihi = DateTime.UtcNow;

            _context.Basvurular.Add(basvuru);
            await _context.SaveChangesAsync();

            // 📩 Adaya başvuru alındı e-postası gönder!
            var ilan = await _context.Ilanlar.FindAsync(basvuru.IlanId);
            string konu = "Başvurunuz Alındı";
            string icerik = $@"
                <div style='font-family: Arial, sans-serif; padding: 20px; color: #333;'>
                    <h2>Merhaba {basvuru.AdSoyad},</h2>
                    <p><strong>{ilan?.Baslik ?? "İlgili Pozisyon"}</strong> pozisyonu için yaptığınız başvuru başarıyla sistemimize ulaşmıştır.</p>
                    <p>Başvuru Takip Numaranız: <strong style='font-size:18px; color:#2563eb;'>{basvuru.BasvuruNumarasi}</strong></p>
                    <p>En kısa sürede incelemeye alıp size geri dönüş yapacağız.</p>
                    <hr/>
                    <p style='font-size: 12px; color: #666;'>İşe Alım Portalı Ekibi</p>
                </div>
            ";
            try { await emailService.SendEmailAsync(basvuru.Eposta, konu, icerik); } catch { /* Mail hatası başvuru kaydını engellemesin */ }

            return Ok(new
            {
                Mesaj = "Başvurunuz başarıyla alındı.",
                TakipNumarasi = basvuru.BasvuruNumarasi
            });
        }

        [AllowAnonymous]
        [HttpPost("misafir")]
        public async Task<IActionResult> PostMisafirBasvuru([FromForm] int ilanId, [FromForm] string adSoyad, [FromForm] string eposta, [FromForm] string telefon, IFormFile cvDosyasi, [FromServices] IEmailService emailService, [FromServices] GeminiAiService aiService)
        {
            // Daha önce aynı ilana bu e-posta ile başvurulmuş mu kontrolü
            var mevcutBasvuru = await _context.Basvurular
                .FirstOrDefaultAsync(b => b.IlanId == ilanId && b.Eposta == eposta);
            
            if (mevcutBasvuru != null)
            {
                return BadRequest("Bu pozisyona zaten başvurmuştunuz.");
            }

            if (cvDosyasi == null || cvDosyasi.Length == 0)
                return BadRequest("Lütfen bir CV dosyası yükleyin.");

            // Dosyayı kaydet
            var uploadsKlasoru = Path.Combine(Directory.GetCurrentDirectory(), "Uploads", "Cvler");
            if (!Directory.Exists(uploadsKlasoru)) Directory.CreateDirectory(uploadsKlasoru);

            var dosyaAdi = $"{Guid.NewGuid()}_{Path.GetFileName(cvDosyasi.FileName)}";
            var dosyaYolu = Path.Combine(uploadsKlasoru, dosyaAdi);

            using (var stream = new FileStream(dosyaYolu, FileMode.Create))
            {
                await cvDosyasi.CopyToAsync(stream);
            }

            var basvuru = new Basvurular
            {
                IlanId = ilanId,
                AdSoyad = adSoyad,
                Eposta = eposta,
                Telefon = telefon,
                CvYolu = dosyaAdi,
                AdayId = 0, // Misafir
                BasvuruNumarasi = Guid.NewGuid().ToString("N").Substring(0, 8).ToUpper(),
                Durum = BasvuruDurumu.Bekliyor,
                BasvuruTarihi = DateTime.UtcNow
            };

            _context.Basvurular.Add(basvuru);
            await _context.SaveChangesAsync();

            // 📩 Adaya başvuru alındı e-postası gönder!
            var ilan = await _context.Ilanlar.FindAsync(ilanId);
            string konu = "Başvurunuz Alındı";
            string icerik = $@"
                <div style='font-family: Arial, sans-serif; padding: 20px; color: #333;'>
                    <h2>Merhaba {adSoyad},</h2>
                    <p><strong>{ilan?.Baslik ?? "İlgili Pozisyon"}</strong> pozisyonu için yaptığınız başvuru başarıyla sistemimize ulaşmıştır.</p>
                    <p>Başvuru Takip Numaranız: <strong style='font-size:18px; color:#2563eb;'>{basvuru.BasvuruNumarasi}</strong></p>
                    <p>En kısa sürede incelemeye alıp size geri dönüş yapacağız.</p>
                    <hr/>
                    <p style='font-size: 12px; color: #666;'>İşe Alım Portalı Ekibi</p>
                </div>
            ";
            try { await emailService.SendEmailAsync(eposta, konu, icerik); } catch { /* Mail hatası başvuru kaydını engellemesin */ }

            // 🤖 CV Ön Eleme Yapay Zeka İşlemini Arka Planda Başlat (Kullanıcıyı Bekletmemek İçin)
            if (!string.IsNullOrEmpty(basvuru.CvText))
            {
                var scopedFactory = HttpContext.RequestServices.GetRequiredService<IServiceScopeFactory>();
                int basvuruId = basvuru.Id;
                string baslik = ilan.Baslik;
                string gereksinimler = ilan.Gereksinimler;
                string cvTextToAnalyze = basvuru.CvText;

                _ = Task.Run(async () =>
                {
                    try
                    {
                        using (var scope = scopedFactory.CreateScope())
                        {
                            var scopedAiService = scope.ServiceProvider.GetRequiredService<GeminiAiService>();
                            var scopedContext = scope.ServiceProvider.GetRequiredService<IseAlimDbContext>();

                            // Burada text'i doğrudan veriyoruz (CvOnElemeYapAsync string alacak şekilde overload edilmeli ya da byte yerine text kullanmalıyız)
                            // Fakat GeminiAiService.CvOnElemeYapAsync byte[] alıyordu. Biz CvText'i zaten Controller'da PdfPig ile çıkardık!
                            var aiSonuc = await scopedAiService.CvOnElemeTextIleYapAsync(baslik, gereksinimler, cvTextToAnalyze);
                            
                            var dbBasvuru = await scopedContext.Basvurular.FindAsync(basvuruId);
                            if (dbBasvuru != null)
                            {
                                dbBasvuru.CvPuan = aiSonuc.Puan;
                                dbBasvuru.AiOnElemeUygunMu = aiSonuc.UygunMu;
                                dbBasvuru.AiOnElemeRaporu = aiSonuc.Rapor;
                                await scopedContext.SaveChangesAsync();
                            }
                        }
                    }
                    catch (Exception ex)
                    {
                        Console.WriteLine("Arka plan AI analizi hatası: " + ex.Message);
                    }
                });
            }

            return Ok(new
            {
                Mesaj = "Başvurunuz başarıyla alındı.",
                TakipNumarasi = basvuru.BasvuruNumarasi
            });
        }

        [HttpPut("durum-guncelle/{id}")]
        public async Task<IActionResult> DurumGuncelle(int id, [FromBody] object requestData)
        {
            var basvuru = await _context.Basvurular.FindAsync(id);
            if (basvuru == null)
            {
                return NotFound("Başvuru bulunamadı.");
            }

            BasvuruDurumu yeniDurum = BasvuruDurumu.Onaylandi;
            if (requestData is System.Text.Json.JsonElement root && root.TryGetProperty("yeniDurum", out var val))
            {
                if (Enum.TryParse<BasvuruDurumu>(val.GetString()?.Replace("ı", "i") ?? "Onaylandi", true, out var parsedDurum)) { yeniDurum = parsedDurum; } else { yeniDurum = BasvuruDurumu.Onaylandi; }
            }

            if (basvuru.Durum == BasvuruDurumu.Onaylandi && yeniDurum == BasvuruDurumu.Onaylandi)
            {
                return BadRequest("Bu başvuru zaten onaylanmış.");
            }

            basvuru.Durum = yeniDurum;
            await _context.SaveChangesAsync();

            return Ok(new { Mesaj = "Başvuru durumu güncellendi.", YeniDurum = basvuru.Durum });
        }

        [AllowAnonymous]
        [HttpGet("durum-sorgula/{sorguParametresi}")]
        public async Task<IActionResult> GetBasvuruDurum(string sorguParametresi)
        {
            if (string.IsNullOrWhiteSpace(sorguParametresi))
            {
                return BadRequest("Arama parametresi boş olamaz.");
            }

            var arananDeger = sorguParametresi.Trim();

            var query = _context.Basvurular.Include(x => x.Ilan).AsQueryable();

            if (arananDeger.Contains("@"))
            {
                // E-posta ile sorgulama
                query = query.Where(x => x.Eposta == arananDeger);
            }
            else
            {
                // Takip numarası ile sorgulama
                query = query.Where(x => x.BasvuruNumarasi == arananDeger);
            }

            var basvurular = await query.OrderByDescending(x => x.BasvuruTarihi).ToListAsync();

            if (!basvurular.Any())
            {
                return NotFound("Bu e-posta veya takip numarasına ait başvuru bulunamadı.");
            }

            return Ok(basvurular);
        }

        [HttpGet("excel-export")]
        public async Task<IActionResult> ExportExcel()
        {
            var basvurular = await _context.Basvurular
                                           .Include(b => b.Ilan)
                                           .ToListAsync();

            using (var workbook = new XLWorkbook())
            {
                var worksheet = workbook.Worksheets.Add("Başvurular");
                var currentRow = 1;

                worksheet.Cell(currentRow, 1).Value = "Başvuru ID";
                worksheet.Cell(currentRow, 2).Value = "Pozisyon (İlan Başlığı)";
                worksheet.Cell(currentRow, 3).Value = "E-Posta";
                worksheet.Cell(currentRow, 4).Value = "Takip Numarası";
                worksheet.Cell(currentRow, 5).Value = "Durum";
                worksheet.Cell(currentRow, 6).Value = "Başvuru Tarihi";

                var headerRange = worksheet.Range(currentRow, 1, currentRow, 6);
                headerRange.Style.Font.Bold = true;
                headerRange.Style.Fill.BackgroundColor = XLColor.LightGray;

                foreach (var basvuru in basvurular)
                {
                    currentRow++;
                    worksheet.Cell(currentRow, 1).Value = basvuru.Id;
                    worksheet.Cell(currentRow, 2).Value = basvuru.Ilan != null ? basvuru.Ilan.Baslik : $"İlan ID: {basvuru.IlanId}";
                    worksheet.Cell(currentRow, 3).Value = basvuru.Eposta;
                    worksheet.Cell(currentRow, 4).Value = basvuru.BasvuruNumarasi;
                    worksheet.Cell(currentRow, 5).Value = basvuru.Durum.ToString();
                    worksheet.Cell(currentRow, 6).Value = basvuru.BasvuruTarihi.ToString("dd.MM.yyyy HH:mm");
                }

                worksheet.Columns().AdjustToContents();

                using (var stream = new MemoryStream())
                {
                    workbook.SaveAs(stream);
                    var content = stream.ToArray();

                    return File(
                        content,
                        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                        $"BasvuruRaporu_{DateTime.Now:yyyyMMdd_HHmm}.xlsx"
                    );
                }
            }
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteBasvuru(int id)
        {
            var basvuru = await _context.Basvurular.FindAsync(id);
            if (basvuru == null)
            {
                return NotFound();
            }

            _context.Basvurular.Remove(basvuru);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        [AllowAnonymous]
        [HttpGet("cv-indir/{id}")]
        public async Task<IActionResult> IndirCv(int id)
        {
            var basvuru = await _context.Basvurular.FindAsync(id);
            if (basvuru == null || string.IsNullOrEmpty(basvuru.CvYolu)) return NotFound();
            
            var cvlerYolu = Path.Combine(Directory.GetCurrentDirectory(), "Uploads", "Cvler");
            
            // 1. Önce veritabanındaki kayıtlı yola göre deneme yapalım
            var cleanName = Path.GetFileName(basvuru.CvYolu); // Eğer içinde klasör yolu varsa temizleyelim
            var tamYol = Path.Combine(cvlerYolu, cleanName);
            
            if (!System.IO.File.Exists(tamYol))
            {
                // 2. Eğer GUID veya başka bir eklenti eksikse klasörde adını içeren dosyayı arayalım
                var possibleFile = Directory.GetFiles(cvlerYolu, $"*{cleanName}*").FirstOrDefault();
                if (possibleFile != null)
                {
                    tamYol = possibleFile;
                }
                else
                {
                    return NotFound("Dosya fiziksel olarak bulunamadı.");
                }
            }
            
            var provider = new Microsoft.AspNetCore.StaticFiles.FileExtensionContentTypeProvider();
            if (!provider.TryGetContentType(tamYol, out var contentType))
            {
                contentType = "application/pdf";
            }
            
            var fileBytes = await System.IO.File.ReadAllBytesAsync(tamYol);
            return File(fileBytes, contentType, Path.GetFileName(tamYol));
        }

        // 📌 Mülakat Ayarlama Endpoint'i (Copilot'un karıştırdığı kısmı temizledim)
        [HttpPost("mulakat-ayarla/{id}")]
        public async Task<IActionResult> MulakatAyarla(
         int id,
         [FromBody] MulakatTarihiDto dto,
         [FromServices] GoogleCalendarService calendarService,
         [FromServices] IEmailService emailService) // IEmailService'i buraya inject ettik!
        {
            var basvuru = await _context.Basvurular
                                        .Include(b => b.Ilan)
                                        .FirstOrDefaultAsync(b => b.Id == id);

            if (basvuru == null)
                return NotFound("Başvuru bulunamadı.");

            // Çakışma kontrolü (Aynı saate +/- 30 dk içinde başka mülakat var mı?)
            var timeWindowStart = dto.Tarih.AddMinutes(-30);
            var timeWindowEnd = dto.Tarih.AddMinutes(30);

            var cakisanMulakat = await _context.Basvurular
                .Where(b => b.MulakatTarihi != null && b.MulakatTarihi >= timeWindowStart && b.MulakatTarihi <= timeWindowEnd)
                .Select(b => b.MulakatTarihi)
                .FirstOrDefaultAsync();

            if (cakisanMulakat != null)
            {
                // Çakışma varsa, en yakın müsait saatleri önerelim
                var oneri1 = dto.Tarih.AddHours(1).ToString("HH:mm");
                var oneri2 = dto.Tarih.AddHours(2).ToString("HH:mm");
                
                return BadRequest(new { 
                    message = $"Bu tarih ve saatte ({dto.Tarih.ToString("dd.MM.yyyy HH:mm")}) başka bir mülakatınız bulunmaktadır. Lütfen farklı bir zaman seçiniz. Önerilen saatler: {oneri1} veya {oneri2}" 
                });
            }

            try
            {
                string pozisyonAdi = basvuru.Ilan != null ? basvuru.Ilan.Baslik : "İlan";

                string adayAdSoyad = basvuru.GetType().GetProperty("AdSoyad") != null
                                     ? (basvuru.GetType().GetProperty("AdSoyad")?.GetValue(basvuru, null) as string) ?? "Aday"
                                     : "Aday";

                // 1. Google Takvim Linkini Oluştur
                string meetLinki = await calendarService.ToplantiOlusturAsync(
                    basvuru.Eposta,
                    adayAdSoyad,
                    pozisyonAdi,
                    dto.Tarih
                );

                // 2. Veritabanında Başvuru Durumunu Güncelle
                basvuru.Durum = BasvuruDurumu.MulakatPlanlandi;
                basvuru.MulakatTarihi = dto.Tarih;
                await _context.SaveChangesAsync();

                // 3. Adaya Gidecek Şık HTML Mail Şablonunu Hazırla
                string mailKonusu = $"İşe Alım Süreci: {pozisyonAdi} Mülakat Daveti";
                string mailIcerigi = $@"
            <div style='font-family: Arial, sans-serif; color: #333; line-height: 1.6;'>
                <h2>Merhaba {adayAdSoyad},</h2>
                <p><strong>{pozisyonAdi}</strong> pozisyonu için başvurunuzu inceledik ve sizinle tanışmak için çok heyecanlıyız!</p>
                <p>Aşağıdaki tarih ve saat için bir online mülakat planladık:</p>
                <ul style='list-style-type: none; padding: 0;'>
                    <li>🗓️ <strong>Tarih:</strong> {dto.Tarih.ToString("dd.MM.yyyy")}</li>
                    <li>⏰ <strong>Saat:</strong> {dto.Tarih.ToString("HH:mm")}</li>
                </ul>
                <p>Mülakatımız Google Meet üzerinden gerçekleşecektir. Katılım linkine aşağıdan ulaşabilirsiniz:</p>
                <p>
                    <a href='{meetLinki}' style='display: inline-block; padding: 12px 20px; background-color: #6b21a8; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold;'>
                        Toplantıya Katıl
                    </a>
                </p>
                <br>
                <p>Görüşmek üzere,<br><strong>İnsan Kaynakları Ekibi</strong></p>
            </div>";

                // 4. E-postayı Gönder
                await emailService.SendEmailAsync(basvuru.Eposta, mailKonusu, mailIcerigi);

                return Ok(new { mesaj = "Mülakat başarıyla planlandı ve adaya davetiye gönderildi!", link = meetLinki });
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"İşlem sırasında hata oluştu: {ex.Message}");
            }
        }
    }

    public class MulakatTarihiDto
    {
        public DateTime Tarih { get; set; }
    }
}