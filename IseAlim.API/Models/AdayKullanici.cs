using System;
using System.ComponentModel.DataAnnotations;

namespace IseAlim.API.Models
{
    public class AdayKullanici
    {
        [Key]
        public int Id { get; set; }

        [Required(ErrorMessage = "Ad Soyad alanı zorunludur.")]
        [StringLength(100, ErrorMessage = "Ad Soyad en fazla 100 karakter olabilir.")]
        public string AdSoyad { get; set; }

        [Required(ErrorMessage = "E-posta adresi zorunludur.")]
        [EmailAddress(ErrorMessage = "Lütfen geçerli bir e-posta adresi giriniz.")] // Yöneticinin geçersiz email kuralı burada devreye giriyor
        public string Eposta { get; set; }

        [Required(ErrorMessage = "Şifre alanı zorunludur.")]
        public string SifreHash { get; set; } // Şifreyi şifreleyerek (hash) tutacağız

        public DateTime KayitTarihi { get; set; } = DateTime.UtcNow;
    }
}