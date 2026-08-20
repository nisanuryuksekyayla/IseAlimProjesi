using System;
using System.Text;
using System.IdentityModel.Tokens.Jwt;
using Microsoft.IdentityModel.Tokens;

public class Program
{
    public static void Main(string[] args)
    {
        string token = args[0];
        string keyStr = "SeninCokGizliVeUzunSifrenBurayaGelecekEnAz32KarakterOlmali12345!";
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(keyStr));
        
        var validationParameters = new TokenValidationParameters
        {
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = key,
            ValidateIssuer = false,
            ValidateAudience = false
        };

        try
        {
            var handler = new JwtSecurityTokenHandler();
            var principal = handler.ValidateToken(token, validationParameters, out SecurityToken validatedToken);
            Console.WriteLine("Token valid!");
            foreach (var claim in principal.Claims)
            {
                Console.WriteLine($"{claim.Type}: {claim.Value}");
            }
        }
        catch (Exception ex)
        {
            Console.WriteLine("Validation failed: " + ex.ToString());
        }
    }
}
