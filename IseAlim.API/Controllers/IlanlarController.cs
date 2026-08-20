using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using IseAlim.API.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using IseAlim.API;

namespace IseAlim.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class IlanlarController : ControllerBase
    {
        private readonly IseAlimDbContext _context;

        public IlanlarController(IseAlimDbContext context)
        {
            _context = context;
        }

        // GET: api/Ilanlar/aktif
        [HttpGet("aktif")]
        public async Task<ActionResult<IEnumerable<Ilanlar>>> GetAktifIlanlar()
        {
            return await _context.Ilanlar.Where(i => i.BitisTarihi >= DateTime.UtcNow).ToListAsync();
        }

        // GET: api/Ilanlar
        // Yöneticilerin tüm ilanları (süresi bitenler dahil) görebilmesi için
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Ilanlar>>> GetTumIlanlar()
        {
            return await _context.Ilanlar.ToListAsync();
        }

        // PUT: api/Ilanlar/5
        // Admin panelinden ilan bilgilerini (resim, açıklama, limit vb.) güncelleyebilmek için
        [HttpPut("{id}")]
        public async Task<IActionResult> PutIlan(int id, Ilanlar ilan)
        {
            if (id != ilan.Id)
            {
                return BadRequest(new { mesaj = "ID uyuşmazlığı." });
            }

            // Eğer resim yolu boş bırakıldıysa veya geçersizse varsayılan bir görsel ata
            if (string.IsNullOrWhiteSpace(ilan.ResimYolu) || !ilan.ResimYolu.StartsWith("http"))
            {
                ilan.ResimYolu = "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=500";
            }

            _context.Entry(ilan).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!_context.Ilanlar.Any(e => e.Id == id))
                {
                    return NotFound(new { mesaj = "Güncellenecek ilan bulunamadı." });
                }
                else
                {
                    throw;
                }
            }

            return Ok(new { mesaj = "İlan başarıyla güncellendi.", ilan });
        }

        // DELETE: api/Ilanlar/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> IlanSil(int id)
        {
            // 1. Önce bu ilana ait başvuruları bul ve sil
            var basvurular = _context.Basvurular.Where(b => b.IlanId == id);
            _context.Basvurular.RemoveRange(basvurular);

            // 2. Sonra ilanı sil
            var ilan = await _context.Ilanlar.FindAsync(id);
            if (ilan == null) return NotFound();

            _context.Ilanlar.Remove(ilan);
            await _context.SaveChangesAsync();

            return Ok(new { mesaj = "İlan ve bağlı başvurular başarıyla silindi." });
        }

        // POST: api/Ilanlar
        // Yeni ilan oluşturma
        [HttpPost]
        public async Task<ActionResult<Ilanlar>> PostIlan(Ilanlar ilan)
        {
            // Eğer resim yolu boşsa veya yerel/geçersiz bir dosya adıysa otomatik varsayılan link ata
            if (string.IsNullOrWhiteSpace(ilan.ResimYolu) || !ilan.ResimYolu.StartsWith("http"))
            {
                ilan.ResimYolu = "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=500";
            }

            _context.Ilanlar.Add(ilan);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetTumIlanlar), new { id = ilan.Id }, ilan);
        }
    }
}