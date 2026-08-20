using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;
using Microsoft.Extensions.Configuration;
using System.IO;

namespace IseAlim.API
{
    public class IseAlimDbContextFactory : IDesignTimeDbContextFactory<IseAlimDbContext>
    {
        public IseAlimDbContext CreateDbContext(string[] args)
        {
            // appsettings.json dosyasını okumak için yapılandırma oluşturuyoruz
            IConfigurationRoot configuration = new ConfigurationBuilder()
                .SetBasePath(Directory.GetCurrentDirectory())
                .AddJsonFile("appsettings.json")
                .Build();

            var optionsBuilder = new DbContextOptionsBuilder<IseAlimDbContext>();

            // Artık şifreyi buraya ezberden yazmak yerine doğrudan appsettings.json'dan alıyor
            var connectionString = configuration.GetConnectionString("DefaultConnection");

            optionsBuilder.UseNpgsql(connectionString);

            return new IseAlimDbContext(optionsBuilder.Options);
        }
    }
}