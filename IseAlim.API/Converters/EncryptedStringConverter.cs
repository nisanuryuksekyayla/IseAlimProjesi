using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using IseAlim.API.Helpers;

namespace IseAlim.API.Converters
{
    public class EncryptedStringConverter : ValueConverter<string, string>
    {
        public EncryptedStringConverter() : base(
            v => string.IsNullOrEmpty(v) ? v : EncryptionHelper.Encrypt(v),
            v => string.IsNullOrEmpty(v) ? v : EncryptionHelper.Decrypt(v))
        {
        }
    }
}