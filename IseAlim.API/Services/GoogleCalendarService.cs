using Google.Apis.Auth.OAuth2;
using Google.Apis.Calendar.v3;
using Google.Apis.Calendar.v3.Data;
using Google.Apis.Services;
using System;
using System.IO;
using System.Threading.Tasks;

namespace IseAlim.API.Services
{
    public class GoogleCalendarService
    {
        private readonly string[] Scopes = { CalendarService.Scope.CalendarEvents };
        private readonly string ApplicationName = "Ise Alim Portali";

        public async Task<string> ToplantiOlusturAsync(string adayEposta, string adayAdSoyad, string pozisyonAdi, DateTime baslangicTarihi)
        {
            GoogleCredential credential;

            using (var stream = new FileStream("credentials.json", FileMode.Open, FileAccess.Read))
            {
                credential = GoogleCredential.FromStream(stream).CreateScoped(Scopes);
            }

            var service = new CalendarService(new BaseClientService.Initializer()
            {
                HttpClientInitializer = credential,
                ApplicationName = ApplicationName,
            });

            // Servis hesapları (Domain-wide delegation olmadan) Google Meet linki üretemediği için
            // mülakat için ücretsiz, limitsiz ve kayıtsız çalışan Jitsi Meet platformunu kullanıyoruz.
            string videoCallLink = $"https://meet.jit.si/IK_Mulakat_{Guid.NewGuid().ToString("N").Substring(0, 8)}";

            Event newEvent = new Event()
            {
                Summary = $"İK Mülakatı: {pozisyonAdi} - {adayAdSoyad}",
                Description = $"Aday E-posta: {adayEposta}\n\nİşe alım mülakatına katılmak için aşağıdaki linke tıklayın:\n{videoCallLink}",
                Location = videoCallLink,
                Start = new EventDateTime()
                {
                    DateTime = baslangicTarihi,
                    TimeZone = "Europe/Istanbul",
                },
                End = new EventDateTime()
                {
                    DateTime = baslangicTarihi.AddMinutes(45),
                    TimeZone = "Europe/Istanbul"
                }
            };

            // Etkinlik ana İK takviminde oluşturuluyor
            var request = service.Events.Insert(newEvent, "yuksekyaylanisanur@gmail.com");

            // Etkinliği takvime ekliyoruz
            var createdEvent = await request.ExecuteAsync();

            return videoCallLink;
        }
    }
}