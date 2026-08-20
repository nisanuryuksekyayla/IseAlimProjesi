using System;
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
        private readonly IConfiguration _configuration;
        private readonly string _apiKey;
        private readonly string _modelUrl;

        public GeminiAiService(HttpClient httpClient, IConfiguration configuration)
        {
            _httpClient = httpClient;
            _configuration = configuration;
            _apiKey = _configuration["GeminiAi:ApiKey"];
            _modelUrl = $"https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent?key={_apiKey}";
        }

        private async Task<string> SendToGeminiAsync(string systemPrompt, string userPrompt, byte[] fileBytes, string mimeType)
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
            var content = new StringContent(jsonBody, Encoding.UTF8, "application/json");

            var response = await _httpClient.PostAsync(_modelUrl, content);
            var responseString = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception($"Gemini API Hatası: {responseString}");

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
            var systemPrompt = "Sen profesyonel bir teknik İK uzmanısın. Adayın CV'sini ve iş ilanını analiz edip adayın bu pozisyona uygun olup olmadığına karar vereceksin. Adayın yetkinlikleri ilanla eşleşmiyorsa UygunMu değerini false yap. Aday henüz mezun değilse ve ilan tecrübe istiyorsa direkt false yap. SADECE JSON formatında yanıt ver: {\"UygunMu\": true, \"Rapor\": \"detaylı analiz...\"}";
            var userPrompt = $"İlan Başlığı: {ilanBaslik}\nİlan Gereksinimleri: {ilanGereksinimler}\nLütfen adayın CV'sini ilanla karşılaştırarak değerlendir.";
            
            var responseStr = await SendToGeminiAsync(systemPrompt, userPrompt, cvBytes, mimeType);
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
    }
}

