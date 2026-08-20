using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using IseAlim.API.Models;

namespace IseAlim.API.Controllers
{
    [Authorize]
    [Route("api/[controller]")]
    [ApiController]
    public class AdaylarController : ControllerBase
    {
        private readonly IseAlimDbContext _context;

        public AdaylarController(IseAlimDbContext context)
        {
            _context = context;
        }

        // GET: api/Adaylar
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Adaylar>>> GetAdaylar()
        {
            return await _context.Adaylar.ToListAsync();
        }

        // GET: api/Adaylar/5
        [HttpGet("{id}")]
        public async Task<ActionResult<Adaylar>> GetAday(int id)
        {
            var aday = await _context.Adaylar.FindAsync(id);

            if (aday == null)
            {
                return NotFound();
            }

            return aday;
        }

        // POST: api/Adaylar
        [HttpPost]
        public async Task<ActionResult<Adaylar>> PostAday(Adaylar aday)
        {
            _context.Adaylar.Add(aday);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetAday), new { id = aday.Id }, aday);
        }

        // DELETE: api/Adaylar/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteAday(int id)
        {
            var aday = await _context.Adaylar.FindAsync(id);
            if (aday == null)
            {
                return NotFound();
            }

            _context.Adaylar.Remove(aday);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}