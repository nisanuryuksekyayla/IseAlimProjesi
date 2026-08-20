using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace IseAlim.API.Models
{
    [Table("SistemLoglari", Schema = "history")]
    public class Loglar
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public string IslemTipi { get; set; } // Örn: "Başvuru Onayı", "Yeni İlan Eklendi"

        public string Aciklama { get; set; } // Örn: "5 numaralı başvuru reddedildi."

        public string Kullanici { get; set; } // İşlemi yapan kişi (Token'dan veya manuel eklenebilir)

        public DateTime IslemTarihi { get; set; }
    }
}