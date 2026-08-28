using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.AspNetCore.Mvc.ModelBinding.Validation; // Doğrulama hatasını çözen kütüphane

namespace IseAlim.API.Models
{
    [Table("Basvurular", Schema = "user_bilgiler")]
    public class Basvurular
    {
        public int Id { get; set; }

        public int IlanId { get; set; }
        public string AdSoyad { get; set; }
        public string Telefon { get; set; }
        public string CvYolu { get; set; }

        public int AdayId { get; set; }

        public string Eposta { get; set; } = string.Empty;

        public string BasvuruNumarasi { get; set; } = string.Empty;

        public BasvuruDurumu Durum { get; set; } = BasvuruDurumu.Bekliyor;

        public DateTime BasvuruTarihi { get; set; }
        
        public DateTime? MulakatTarihi { get; set; }

        // Yapay Zeka (AI) Alanları
        public int? AiPuan { get; set; }
        public string? AiDegerlendirme { get; set; } = string.Empty;
        public string? AiSorular { get; set; } = string.Empty; // JSON string olarak saklanabilir
        public string? AiDurum { get; set; } = "Bekliyor"; // Bekliyor, Mülakat Atandı, Tamamlandı
        public string? AiAdayCevaplari { get; set; } = string.Empty; // Adayın verdiği cevaplar JSON string olarak

        public string? AiOnElemeRaporu { get; set; } = string.Empty; // AI CV Ön eleme metni
        public bool? AiOnElemeUygunMu { get; set; } // CV İlana uygun mu?
        public int? CvPuan { get; set; }

        // Extracted PDF text for searching
        public string? CvText { get; set; } = string.Empty;

        // Sadece BİR TANE ilişki tanımlıyoruz ve tipi "Ilanlar" yapıyoruz
        [ValidateNever]
        [ForeignKey("IlanId")]
        public virtual Ilanlar Ilan { get; set; }
    }
}