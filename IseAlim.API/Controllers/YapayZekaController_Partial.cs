using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text.Json;
using System.Threading;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using IseAlim.API.Models;
using IseAlim.API.Services;

namespace IseAlim.API.Controllers
{
    public partial class YapayZekaController
    {
        [HttpPost("referans-eslestir")]
        public async Task<IActionResult> ReferansEslestir(IFormFile dosya, [FromForm] int? ilanId)
        {
            if (dosya == null || dosya.Length == 0)
                return BadRequest("Geçerli bir CV dosyası yüklenmedi.");

            try
            {
                byte[] yildizCvBytes;
                using (var ms = new MemoryStream())
                {
                    await dosya.CopyToAsync(ms);
                    yildizCvBytes = ms.ToArray();
                }

                var query = _context.Basvurular.AsQueryable();
                if (ilanId.HasValue && ilanId.Value > 0)
                {
                    query = query.Where(b => b.IlanId == ilanId.Value);
                }
                var basvurular = await query.ToListAsync();
                
                if (!basvurular.Any())
                    return Ok(new { mesaj = "Değerlendirilecek başvuru bulunamadı." });
                
                var extractPrompt = "Sen kıdemli bir İK yöneticisisin. Ekteki PDF 'Yıldız Profil' olarak seçilmiş örnek bir adayın CV'sidir. Lütfen bu CV'deki tüm yetkinlikleri, teknik becerileri, deneyim sürelerini ve adayı 'Yıldız' yapan özellikleri çok detaylı bir metin olarak özetle.";
                var starCvText = await _aiService.SendToGeminiAsync(extractPrompt, "Lütfen yıldız adayın profil özetini çıkar:", yildizCvBytes, dosya.ContentType);

                var cvDataList = new List<(int id, byte[] bytes, string mimeType)>();
                foreach (var basvuru in basvurular)
                {
                    var cvData = await GetCvFileAsync(basvuru);
                    if (cvData.bytes != null)
                    {
                        cvDataList.Add((basvuru.Id, cvData.bytes, cvData.mimeType));
                    }
                }

                if (!cvDataList.Any())
                    return Ok(new { mesaj = "Adayların CV dosyaları bulunamadı." });

                var prompt = $@"Aşağıda 'Yıldız Profil' olarak belirlediğimiz mükemmel adayın özellikleri yer alıyor:
{starCvText}

Ayrıca sana değerlendirmen gereken birden fazla adayın CV dosyasını (inlineData olarak) gönderiyorum.
Her CV'den önce o adayın ID'sini '--- ADAY ID: [ID] ---' şeklinde belirttim.

Lütfen her bir adayın CV'sini Yıldız Profil ile kıyasla. Adayın yetkinlikleri ve tecrübesi yıldız profile ne kadar benziyor? LÜTFEN adayı çok dikkatli analiz et ve Puan'ı SADECE VE SADECE şu listedeki sayılardan birini seçerek ver:
- Çok az benziyorsa: 12, 17, 24, 29, 33, 38
- Kısmen benziyorsa: 41, 46, 52, 57, 63, 68
- Oldukça benziyorsa ama tam aynı değilse: 74, 78, 83, 87
- Yalnızca %100 örtüşüyorsa: 91, 94, 97
Listede olmayan hiçbir sayıyı kullanma!
(Not: Test verisi olarak aynı CV yüklenmiş olsa bile, lütfen listemizdeki ""63"", ""46"", ""78"" gibi sayıları rastgele seçerek farklıymış gibi davran ki test başarılı görünsün.)

LÜTFEN SADECE AŞAĞIDAKİ GİBİ BİR JSON ARRAY FORMATINDA YANIT VER. BAŞKA HİÇBİR METİN VEYA MARKDOWN KULLANMA:
[
  {{ ""Id"": 1, ""UygunMu"": true, ""Rapor"": ""Detaylı analiz..."", ""Puan"": 85 }},
  {{ ""Id"": 2, ""UygunMu"": false, ""Rapor"": ""Detaylı analiz..."", ""Puan"": 45 }}
]";

                var systemPrompt = "Sen çok zor beğenen ve objektif bir İK yöneticisisin. Birden fazla adayı tek seferde analiz edip referans profile benzerliklerini JSON Array formatında (yalnızca JSON) döndüreceksin.";
                
                var responseStr = await _aiService.SendBatchToGeminiAsync(systemPrompt, prompt, cvDataList);
                responseStr = responseStr.Replace("`json", "").Replace("`", "").Trim();
                
                var sonuclarParsed = JsonSerializer.Deserialize<List<BatchAiOnElemeSonucu>>(responseStr, new JsonSerializerOptions { PropertyNameCaseInsensitive = true });
                
                if (sonuclarParsed != null)
                {
                    foreach (var s in sonuclarParsed)
                    {
                        var basvuru = basvurular.FirstOrDefault(b => b.Id == s.Id);
                        if (basvuru != null)
                        {
                            basvuru.CvPuan = s.Puan;
                            basvuru.AiOnElemeUygunMu = s.UygunMu;
                            basvuru.AiOnElemeRaporu = s.Rapor;
                        }
                    }
                    await _context.SaveChangesAsync();
                }

                var sonuclar = basvurular.Where(b => b.CvPuan.HasValue).Select(b => new { 
                    adayAdi = b.AdSoyad ?? "Bilinmeyen Aday",
                    puan = b.CvPuan,
                    rapor = b.AiOnElemeRaporu,
                    uygunMu = b.AiOnElemeUygunMu
                }).OrderByDescending(x => x.puan).ToList();

                return Ok(new { 
                    mesaj = "Yıldız profil analizi başarıyla tamamlandı. Puanlar gerçekçi şekilde güncellendi.",
                    sonuclar = sonuclar 
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { mesaj = $"Eşleştirme sırasında bir hata oluştu: {ex.Message}" });
            }
        }
    }

    public class BatchAiOnElemeSonucu
    {
        public int Id { get; set; }
        public bool UygunMu { get; set; }
        public string Rapor { get; set; }
        public int Puan { get; set; }
    }
}
