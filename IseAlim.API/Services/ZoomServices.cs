using System;
using System.Collections.Generic; // FormUrlEncodedContent için gerekli
using System.Net.Http;
using System.Threading.Tasks;
using System.Text;
using Newtonsoft.Json;
using Microsoft.Extensions.Configuration; // appsettings'den veri okumak için eklendi

public class ZoomService
{
    private readonly HttpClient _httpClient;
    private readonly IConfiguration _configuration; // Magic string'den kurtulmak için eklendi

    public ZoomService(HttpClient httpClient, IConfiguration configuration)
    {
        _httpClient = httpClient;
        _configuration = configuration;
    }

    public async Task<string> CreateMeetingAsync(string topic, DateTime startTime, int durationMinutes = 45)
    {
        var token = await GetZoomAccessTokenAsync();

        var meetingRequest = new
        {
            topic = topic,
            type = 2,
            start_time = startTime.ToUniversalTime().ToString("yyyy-MM-ddTHH:mm:ssZ"),
            duration = durationMinutes,
            timezone = "Europe/Istanbul",
            settings = new
            {
                join_before_host = false,
                approval_type = 0,
                registration_type = 1,
                enforce_login = false
            }
        };

        var jsonContent = new StringContent(
            JsonConvert.SerializeObject(meetingRequest),
            Encoding.UTF8,
            "application/json");

        var request = new HttpRequestMessage(HttpMethod.Post, "https://api.zoom.us/v2/users/me/meetings");
        request.Headers.Authorization = new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", token);
        request.Content = jsonContent;

        var response = await _httpClient.SendAsync(request);

        // Hata durumunda C#'ın patlaması yerine bize Zoom'un ne dediğini söylesin
        if (!response.IsSuccessStatusCode)
        {
            var error = await response.Content.ReadAsStringAsync();
            throw new Exception($"Zoom Toplantı Oluşturma Hatası: {error}");
        }

        var jsonResponse = await response.Content.ReadAsStringAsync();
        dynamic data = JsonConvert.DeserializeObject(jsonResponse);

        return data.join_url;
    }

    public async Task<string> GetZoomAccessTokenAsync()
    {
        // 1. Şifreleri (Magic Strings) appsettings.json'dan çekiyoruz
        var accountId = _configuration["ZoomSettings:AccountId"];
        var clientId = _configuration["ZoomSettings:ClientId"];
        var clientSecret = _configuration["ZoomSettings:ClientSecret"];

        if (string.IsNullOrEmpty(clientId) || string.IsNullOrEmpty(clientSecret) || string.IsNullOrEmpty(accountId))
            throw new Exception("Zoom bilgileri (AccountId, ClientId, ClientSecret) appsettings.json içinde eksik!");

        var authString = $"{clientId}:{clientSecret}";
        var authBase64 = Convert.ToBase64String(Encoding.UTF8.GetBytes(authString));

        var request = new HttpRequestMessage(HttpMethod.Post, "https://zoom.us/oauth/token");
        request.Headers.Authorization = new System.Net.Http.Headers.AuthenticationHeaderValue("Basic", authBase64);

        // 2. Zoom'un yeni Server-to-Server OAuth standardı: account_credentials
        var formData = new[]
        {
            new KeyValuePair<string, string>("grant_type", "account_credentials"),
            new KeyValuePair<string, string>("account_id", accountId)
        };

        request.Content = new FormUrlEncodedContent(formData);

        var response = await _httpClient.SendAsync(request);

        // 3. Yine hata durumunda detayı gösterelim
        if (!response.IsSuccessStatusCode)
        {
            var error = await response.Content.ReadAsStringAsync();
            throw new Exception($"Zoom Token Alınamadı! Hata: {error}");
        }

        var jsonResponse = await response.Content.ReadAsStringAsync();
        dynamic data = JsonConvert.DeserializeObject(jsonResponse);

        return data.access_token;
    }
}