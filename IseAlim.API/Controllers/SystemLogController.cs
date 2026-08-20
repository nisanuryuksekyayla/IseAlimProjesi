using IseAlim.API.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;

namespace IseAlim.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    // [Authorize(Roles = "IK")] // Uncomment when auth is properly setup in frontend for admin
    public class SystemLogController : ControllerBase
    {
        private readonly IseAlimDbContext _context;

        public SystemLogController(IseAlimDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetLogs()
        {
            var logs = await _context.SystemLogs
                .OrderByDescending(l => l.Timestamp)
                .Take(200) // limit for dashboard performance
                .ToListAsync();

            return Ok(logs);
        }

        [HttpGet("test-hata")]
        [AllowAnonymous]
        public IActionResult TestHata()
        {
            throw new System.Exception("Suni Trafik (Test) butonu tarafından oluşturulan simüle edilmiş bir kritik sistem hatası!");
        }
    }
}
