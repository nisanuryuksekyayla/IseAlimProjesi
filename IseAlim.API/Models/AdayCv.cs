using System;
using System.ComponentModel.DataAnnotations;

namespace IseAlim.API.Models
{
    public class AdayCv
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public int AdayKullaniciId { get; set; } // Hangi adaya ait olduğu

        [Required]
        public string DosyaAdi { get; set; } // Orijinal dosya adı (ornegim cv.pdf)

        [Required]
        public string DosyaYolu { get; set; } // Sunucuda saklandığı yol

        public DateTime YuklemeTarihi { get; set; } = DateTime.UtcNow;

        public bool VarsayilanMi { get; set; } = false; // Tekte başvuru için seçili olan CV

        // Arama (Search) ve Yapay Zeka (AI) için PDF içinden çıkarılmış metin
        public string? CvMetni { get; set; } 
    }
}