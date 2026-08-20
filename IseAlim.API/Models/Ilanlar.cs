using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace IseAlim.API.Models
{
    [Table("Ilanlar", Schema = "backoffice")]
    public class Ilanlar
    {
        [Key]
        public int Id { get; set; }
        public string Baslik { get; set; }
        public string Departman { get; set; }
        public string Sektor { get; set; }
        public string Lokasyon { get; set; }
        public int KabulLimiti { get; set; }
        public string Aciklama { get; set; }
        public string HtmlIcerik { get; set; }
        public string ResimYolu { get; set; }
        public string Sorumluluklar { get; set; }
        public string Gereksinimler { get; set; }
        public string CalismaTuru { get; set; }
        public string DeneyimSeviyesi { get; set; }
        public string Ayricaliklar { get; set; }
        public DateTime BaslangicTarihi { get; set; }
        public DateTime BitisTarihi { get; set; }
    }
}