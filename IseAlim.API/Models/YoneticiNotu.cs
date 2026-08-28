using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace IseAlim.API.Models
{
    [Table("YoneticiNotlari", Schema = "user_bilgiler")]
    public class YoneticiNotu
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public int BasvuruId { get; set; }

        [Required]
        public int AdminId { get; set; }

        [Required]
        public string AdminAdSoyad { get; set; }

        [Required]
        public string NotMetni { get; set; }

        public DateTime OlusturmaTarihi { get; set; } = DateTime.UtcNow;

        [ForeignKey("BasvuruId")]
        public virtual Basvurular Basvuru { get; set; }
    }
}
