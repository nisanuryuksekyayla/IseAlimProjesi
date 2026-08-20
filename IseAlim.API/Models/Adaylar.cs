using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using IseAlim.API.Constants;

namespace IseAlim.API.Models;

[Table("Adaylar")]
public partial class Adaylar
{
    [Key]
    public int Id { get; set; }

    public string AdSoyad { get; set; } = null!;

    public string Telefon { get; set; } = null!;

    [Required(ErrorMessage = AppConstants.ErrorMessages.ZorunluAlan)]
    [EmailAddress(ErrorMessage = AppConstants.ErrorMessages.GecersizEposta)]
    public string Email { get; set; } = null!;

    public string CvDosyaYolu { get; set; } = null!;
    public string Sifre { get; set; }

    public string? Universite { get; set; }
    public string? Bolum { get; set; }
    
    [Column(TypeName = "jsonb")]
    public string? CvJson { get; set; }

    public DateTime? KayitTarihi { get; set; }

    public virtual ICollection<Basvurular> Basvurulars { get; set; } = new List<Basvurular>();
}