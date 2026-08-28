using System.Net;
using System.Net.Mail;
using System.Threading.Tasks;

namespace IseAlim.API.Helpers
{
    public interface IEmailService
    {
        Task SendEmailAsync(string toEmail, string subject, string body, string icsContent = null);
    }

    public class EmailService : IEmailService
    {
        private readonly Microsoft.Extensions.Configuration.IConfiguration _configuration;

        public EmailService(Microsoft.Extensions.Configuration.IConfiguration configuration)
        {
            _configuration = configuration;
        }

        public async Task SendEmailAsync(string toEmail, string subject, string body, string icsContent = null)
        {
            var smtpServer = _configuration["EmailSettings:SmtpServer"];
            var port = int.Parse(_configuration["EmailSettings:Port"] ?? "587");
            var senderEmail = _configuration["EmailSettings:SenderEmail"];
            var senderPassword = _configuration["EmailSettings:SenderPassword"];
            var senderName = _configuration["EmailSettings:SenderName"] ?? "Ise Alim Portali";

            var smtpClient = new SmtpClient(smtpServer)
            {
                Port = port,
                Credentials = new NetworkCredential(senderEmail, senderPassword),
                EnableSsl = true,
            };

            var mailMessage = new MailMessage
            {
                From = new MailAddress(senderEmail, senderName),
                Subject = subject,
                Body = body,
                IsBodyHtml = true,
            };

            mailMessage.To.Add(toEmail);

            if (!string.IsNullOrEmpty(icsContent))
            {
                byte[] bytes = System.Text.Encoding.UTF8.GetBytes(icsContent);
                var ms = new System.IO.MemoryStream(bytes);
                var contentType = new System.Net.Mime.ContentType("text/calendar; method=REQUEST; charset=UTF-8");
                var attachment = new Attachment(ms, contentType);
                attachment.Name = "invite.ics";
                mailMessage.Attachments.Add(attachment);
            }

            await smtpClient.SendMailAsync(mailMessage);
        }
    }
}

