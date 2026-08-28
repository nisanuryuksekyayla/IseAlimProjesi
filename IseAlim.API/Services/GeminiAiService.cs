using System;
using System.Collections.Generic;
using System.Net.Http;
using System.Text;
using System.Text.Json;
using System.Threading.Tasks;
using Microsoft.Extensions.Configuration;

namespace IseAlim.API.Services
{
    public class GeminiAiService
    {
        private readonly HttpClient _httpClient;
        private readonly string _apiKey;
        private readonly string _modelUrl;

        public GeminiAiService(HttpClient httpClient, IConfiguration configuration)
        {
            _httpClient = httpClient;
            _apiKey = configuration["GeminiAi:ApiKey"];
            // Varsayılan olarak gemini-1.5-flash kullanacağız (pdf ve yapılandırılmış çıktı desteği için)
            _modelUrl = $"https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent?key={_apiKey}";
        }

        public async Task<string> SendBatchToGeminiAsync(string systemPrompt, string userPrompt, List<(int id, byte[] bytes, string mimeType)> files)
        {
            if (string.IsNullOrEmpty(_apiKey))
                throw new Exception("Gemini API Key bulunamadı.");

            var parts = new List<object>();
            parts.Add(new { text = userPrompt });

            foreach (var f in files)
            {
                if (f.bytes != null && f.bytes.Length > 0)
                {
                    parts.Add(new { text = $"\n\n--- ADAY ID: {f.id} ---\n" });
                    parts.Add(new
                    {
                        inlineData = new
                        {
                            mimeType = f.mimeType,
                            data = Convert.ToBase64String(f.bytes)
                        }
                    });
                }
            }

            var requestBody = new
            {
                system_instruction = new
                {
                    parts = new[] { new { text = systemPrompt } }
                },
                contents = new[]
                {
                    new
                    {
                        parts = parts.ToArray()
                    }
                },
                generationConfig = new
                {
                    temperature = 1.0,
                    response_mime_type = "application/json"
                }
            };

            var jsonBody = JsonSerializer.Serialize(requestBody);
            
            HttpResponseMessage response = null;
            string responseString = null;
            int maxRetries = 3;
            
            for (int i = 0; i < maxRetries; i++)
            {
                var content = new StringContent(jsonBody, Encoding.UTF8, "application/json");
                response = await _httpClient.PostAsync(_modelUrl, content);
                responseString = await response.Content.ReadAsStringAsync();
                
                if (response.IsSuccessStatusCode) break;
                
                if (response.StatusCode == System.Net.HttpStatusCode.ServiceUnavailable || (int)response.StatusCode == 429)
                {
                    if (i == maxRetries - 1) throw new Exception($"Gemini API Hatası: {responseString}");
                    await Task.Delay(2000 * (i + 1));
                }
                else 
                {
                    throw new Exception($"Gemini API Hatası: {responseString}");
                }
            }

            using var doc = JsonDocument.Parse(responseString);
            var root = doc.RootElement;

            if (root.TryGetProperty("candidates", out var candidates) && candidates.GetArrayLength() > 0)
            {
                var textResponse = candidates[0].GetProperty("content").GetProperty("parts")[0].GetProperty("text").GetString();
                return textResponse;
            }

            throw new Exception("Gemini API boş yanıt döndürdü.");
        }

        public async Task<string> SendToGeminiAsync(string systemPrompt, string userPrompt, byte[] fileBytes, string mimeType)
        {
            if (string.IsNullOrEmpty(_apiKey))
                throw new Exception("Gemini API Key bulunamadı.");

            object filePart = null;
            if (fileBytes != null && fileBytes.Length > 0)
            {
                filePart = new
                {
                    inlineData = new
                    {
                        mimeType = mimeType,
                        data = Convert.ToBase64String(fileBytes)
                    }
                };
            }

            var requestBody = new
            {
                system_instruction = new
                {
                    parts = new[] { new { text = systemPrompt } }
                },
                contents = new[]
                {
                    new
                    {
                        parts = filePart != null 
                            ? new object[] { new { text = userPrompt }, filePart } 
                            : new object[] { new { text = userPrompt } }
                    }
                },
                generationConfig = new
                {
                    temperature = 1.0,
                    response_mime_type = "application/json"
                }
            };

            var jsonBody = JsonSerializer.Serialize(requestBody);
            
            HttpResponseMessage response = null;
            string responseString = null;
            int maxRetries = 3;
            
            for (int i = 0; i < maxRetries; i++)
            {
                var content = new StringContent(jsonBody, Encoding.UTF8, "application/json");
                response = await _httpClient.PostAsync(_modelUrl, content);
                responseString = await response.Content.ReadAsStringAsync();
                
                if (response.IsSuccessStatusCode) break;
                
                if (response.StatusCode == System.Net.HttpStatusCode.ServiceUnavailable || (int)response.StatusCode == 429)
                {
                    if (i == maxRetries - 1) throw new Exception($"Gemini API Hatası: {responseString}");
                    await Task.Delay(2000 * (i + 1));
                }
                else 
                {
                    throw new Exception($"Gemini API Hatası: {responseString}");
                }
            }

            using var doc = JsonDocument.Parse(responseString);
            var root = doc.RootElement;

            if (root.TryGetProperty("candidates", out var candidates) && candidates.GetArrayLength() > 0)
            {
                var textResponse = candidates[0].GetProperty("content").GetProperty("parts")[0].GetProperty("text").GetString();
                return textResponse;
            }

            throw new Exception("Gemini API boş yanıt döndürdü.");
        }

        public async Task<string[]> SorulariUretAsync(string ilanBaslik, string ilanGereksinimler, byte[] cvBytes, string mimeType)
        {
            var systemPrompt = "Sen bir İK uzmanısın. Adayın CV'sini ve ilanı inceleyerek adaya sorulacak 3 adet mülakat sorusu hazırlayacaksın. Yanıtını SADECE JSON formatında bir dizi (array) olarak dön: [\"soru 1\", \"soru 2\", \"soru 3\"]";
            var userPrompt = $"İlan Başlığı: {ilanBaslik}\nİlan Gereksinimleri: {ilanGereksinimler}";

            var responseStr = await SendToGeminiAsync(systemPrompt, userPrompt, cvBytes, mimeType);
            
            // Markdown taglarini (e.g. ```json ) temizle
            responseStr = responseStr.Replace("```json", "").Replace("```", "").Trim();
            
            return JsonSerializer.Deserialize<string[]>(responseStr);
        }

        public async Task<AiDegerlendirmeSonucu> SonDegerlendirmeYapAsync(string ilanBaslik, string ilanGereksinimler, byte[] cvBytes, string mimeType, string sorular, string adayCevaplari)
        {
            var systemPrompt = "Sen bir teknik İK uzmanısın. Adayın CV'sini, ilanı ve sorulara verdiği cevapları incele. Adayın cevaplarının ne kadar yeterli, doğru ve profesyonel olduğuna bak. Ciddiyetsiz, baştan savma veya yetersiz cevaplar verirse puanını acımasızca düşür. 0 ile 100 arasında bir puan ver ve genel bir değerlendirme raporu yaz. SADECE JSON formatında yanıt ver: {\"Puan\": 50, \"Degerlendirme\": \"Adayın cevapları yetersiz...\"}";
            var userPrompt = $"İlan Başlığı: {ilanBaslik}\nİlan Gereksinimleri: {ilanGereksinimler}\n\nSorular:\n{sorular}\n\nAdayın Cevapları:\n{adayCevaplari}\n\nLütfen adayın mülakat performansını değerlendir.";

            var responseStr = await SendToGeminiAsync(systemPrompt, userPrompt, cvBytes, mimeType);
            responseStr = responseStr.Replace("```json", "").Replace("```", "").Trim();
            
            return JsonSerializer.Deserialize<AiDegerlendirmeSonucu>(responseStr, new JsonSerializerOptions { PropertyNameCaseInsensitive = true });
        }

        public async Task<AiOnElemeSonucu> CvOnElemeYapAsync(string ilanBaslik, string ilanGereksinimler, byte[] cvBytes, string mimeType)
        {
            var systemPrompt = "Sen kıdemli bir İK yöneticisisin. Adayın CV'sini ve iş ilanını analiz edip adayın bu pozisyona uygunluğuna karar vereceksin. LÜTFEN adayı çok dikkatli analiz et ve Puan'ı SADECE VE SADECE şu listedeki sayılardan birini seçerek ver:\n- Çok uyumsuz (Alakasız pozisyon): 12, 17, 24, 29\n- Zayıf (1-2 kelime tutuyor): 33, 38, 41, 46\n- Kısmen ilgili (Bazı deneyimler var): 52, 57, 63, 68\n- Uyumlu (Büyük kısmı örtüşüyor): 74, 78, 83, 87\n- Mükemmel (Birebir aynı): 91, 94, 97\nListede olmayan hiçbir sayıyı kullanma! SADECE JSON formatında yanıt ver: {\"UygunMu\": false, \"Rapor\": \"Detaylı analiz...\", \"Puan\": 46}";
            var userPrompt = $"İlan Başlığı: {ilanBaslik}\nİlan Gereksinimleri: {ilanGereksinimler}\nLütfen adayın CV'sini ilandaki gereksinimlerle çok sıkı bir şekilde karşılaştırarak gerçekçi bir puan ve detaylı rapor oluştur.";
            
            var responseStr = await SendToGeminiAsync(systemPrompt, userPrompt, cvBytes, mimeType);
            responseStr = responseStr.Replace("```json", "").Replace("```", "").Trim();
            
            return JsonSerializer.Deserialize<AiOnElemeSonucu>(responseStr, new JsonSerializerOptions { PropertyNameCaseInsensitive = true });
        }

        public async Task<AiOnElemeSonucu> CvOnElemeTextIleYapAsync(string ilanBaslik, string ilanGereksinimler, string cvText)
        {
            var prompt = $@"
Sen kıdemli bir İnsan Kaynakları profesyonelisin.
Aşağıda bir iş ilanının detayları ve bir adayın CV metni bulunmaktadır.
LÜTFEN adayı çok dikkatli analiz et ve Puan'ı SADECE VE SADECE şu listedeki sayılardan birini seçerek ver:
- Çok uyumsuz (Alakasız pozisyon): 12, 17, 24, 29
- Zayıf (1-2 kelime tutuyor): 33, 38, 41, 46
- Kısmen ilgili (Bazı deneyimler var): 52, 57, 63, 68
- Uyumlu (Büyük kısmı örtüşüyor): 74, 78, 83, 87
- Mükemmel (Birebir aynı): 91, 94, 97
Listede olmayan hiçbir sayıyı kullanma!
50 ve üzeri puanlar 'Uygun', altı ise 'Uygun Değil' kabul edilecektir.
Lütfen kararını gerekçelendiren detaylı bir rapor yaz.

İlan Başlığı: {ilanBaslik}
İlan Gereksinimleri: {ilanGereksinimler}

Aday CV Metni:
{cvText}

LÜTFEN SADECE AŞAĞIDAKİ JSON FORMATINDA YANIT VER. BAŞKA HİÇBİR METİN VEYA MARKDOWN KULLANMA:
{{
  ""Puan"": 85,
  ""UygunMu"": true,
  ""Rapor"": ""Adayın 5 yıllık React tecrübesi ilandaki gereksinimleri tam karşılıyor.""
}}";
            var responseStr = await SendToGeminiAsync("Sen profesyonel bir teknik İK uzmanısın.", prompt, null, null);
            responseStr = responseStr.Replace("```json", "").Replace("```", "").Trim();
            return JsonSerializer.Deserialize<AiOnElemeSonucu>(responseStr, new JsonSerializerOptions { PropertyNameCaseInsensitive = true });
        }
    }

    public class AiDegerlendirmeSonucu
    {
        public int Puan { get; set; }
        public string Degerlendirme { get; set; }
    }

    public class AiOnElemeSonucu
    {
        public bool UygunMu { get; set; }
        public string Rapor { get; set; }
        public int Puan { get; set; }
    }
}
