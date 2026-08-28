using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using IseAlim.API.Models;
using System;
using System.Linq;
using System.Threading.Tasks;

namespace IseAlim.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class YoneticiNotlariController : ControllerBase
    {
        private readonly IseAlimDbContext _context;

        public YoneticiNotlariController(IseAlimDbContext context)
        {
            _context = context;
        }

        [HttpGet("basvuru/{basvuruId}")]
        public async Task<IActionResult> GetNotlar(int basvuruId)
        {
            var notlar = await _context.YoneticiNotlari
                .Where(n => n.BasvuruId == basvuruId)
                .OrderByDescending(n => n.OlusturmaTarihi)
                .ToListAsync();

            return Ok(notlar);
        }

        [HttpPost]
        public async Task<IActionResult> Ekle([FromBody] YoneticiNotuDto dto)
        {
            var not = new YoneticiNotu
            {
                BasvuruId = dto.BasvuruId,
                AdminId = dto.AdminId,
                AdminAdSoyad = dto.AdminAdSoyad,
                NotMetni = dto.NotMetni,
                OlusturmaTarihi = DateTime.UtcNow
            };

            _context.YoneticiNotlari.Add(not);
            await _context.SaveChangesAsync();

            return Ok(not);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Guncelle(int id, [FromBody] YoneticiNotuDto dto)
        {
            var not = await _context.YoneticiNotlari.FindAsync(id);
            if (not == null)
            {
                return NotFound("Not bulunamadı.");
            }

            not.NotMetni = dto.NotMetni;
            // Optionally update the admin's name if they changed it
            if (!string.IsNullOrEmpty(dto.AdminAdSoyad))
            {
                not.AdminAdSoyad = dto.AdminAdSoyad;
            }

            await _context.SaveChangesAsync();
            return Ok(not);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Sil(int id)
        {
            var not = await _context.YoneticiNotlari.FindAsync(id);
            if (not == null)
            {
                return NotFound("Not bulunamadı.");
            }

            _context.YoneticiNotlari.Remove(not);
            await _context.SaveChangesAsync();
            return Ok(new { Mesaj = "Not silindi." });
        }
    }

    public class YoneticiNotuDto
    {
        public int BasvuruId { get; set; }
        public int AdminId { get; set; }
        public string AdminAdSoyad { get; set; }
        public string NotMetni { get; set; }
    }
}
