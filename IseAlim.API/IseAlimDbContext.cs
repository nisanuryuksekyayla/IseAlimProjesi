using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using IseAlim.API.Models;
using IseAlim.API.Helpers;

namespace IseAlim.API
{
    public class IseAlimDbContext : DbContext
    {
        public IseAlimDbContext(DbContextOptions<IseAlimDbContext> options) : base(options)
        {
        }

        public DbSet<Ilanlar> Ilanlar { get; set; }
        public DbSet<Basvurular> Basvurular { get; set; }
        public DbSet<Adaylar> Adaylar { get; set; }
        public DbSet<Yonetici> Yoneticiler { get; set; }
        public DbSet<AdayKullanici> AdayKullanicilar { get; set; }
        public DbSet<AdayCv> AdayCvs { get; set; }
        public DbSet<SystemLog> SystemLogs { get; set; }
        public DbSet<YoneticiNotu> YoneticiNotlari { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // PostgreSQL Şema Tanımlamaları (pgAdmin ile tam uyumlu)
            modelBuilder.Entity<Ilanlar>().ToTable("Ilanlar", schema: "backoffice");
            modelBuilder.Entity<Yonetici>().ToTable("Yoneticiler", schema: "backoffice");

            modelBuilder.Entity<Adaylar>().ToTable("Adaylar", schema: "user_bilgiler");
            modelBuilder.Entity<Basvurular>().ToTable("basvurular", schema: "public");
            modelBuilder.Entity<SystemLog>().ToTable("SystemLogs", schema: "public");

            // Şifreleme Dönüştürücüsü (ValueConverter)
            var converter = new ValueConverter<string, string>(
                v => EncryptionHelper.Encrypt(v),
                v => EncryptionHelper.Decrypt(v)
            );

            // Adaylar tablosundaki hassas verilerin şifrelenmesi
            modelBuilder.Entity<Adaylar>()
                .Property(a => a.Email)
                .HasConversion(converter);

            modelBuilder.Entity<Adaylar>()
                .Property(a => a.Telefon)
                .HasConversion(converter);

            // BasvuruDurumu Enum'unu veritabanında string olarak sakla
            modelBuilder.Entity<Basvurular>()
                .Property(b => b.Durum)
                .HasConversion(new EnumToStringConverter<BasvuruDurumu>());
        }
    }
}