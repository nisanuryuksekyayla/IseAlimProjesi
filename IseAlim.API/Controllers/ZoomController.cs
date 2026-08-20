using Microsoft.AspNetCore.Mvc;
using System;
using System.Threading.Tasks;

namespace IseAlim.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ZoomController : ControllerBase
    {
        private readonly ZoomService _zoomService;

        public ZoomController(ZoomService zoomService)
        {
            _zoomService = zoomService;
        }

        // POST: api/zoom/createmeeting
        [HttpPost("createmeeting")]
        public async Task<IActionResult> CreateMeeting([FromBody] MeetingRequestModel model)
        {
            if (model == null || string.IsNullOrWhiteSpace(model.Topic))
            {
                return BadRequest("Geçerli toplantı bilgileri girilmeli.");
            }

            try
            {
                var joinUrl = await _zoomService.CreateMeetingAsync(model.Topic, model.StartTime, model.Duration);
                return Ok(new { joinUrl });
            }
            catch (Exception ex)
            {
                // Hata durumunda detaylı loglama yapılabilir
                return StatusCode(500, "Toplantı oluşturulurken hata oluştu: " + ex.Message);
            }
        }

        // GET: api/zoom/token
        [HttpGet("token")]
        public async Task<IActionResult> GetToken()
        {
            try
            {
                var token = await _zoomService.GetZoomAccessTokenAsync();
                return Ok(token);
            }
            catch (Exception ex)
            {
                return StatusCode(500, "Token alınırken hata oluştu: " + ex.Message);
            }
        }
    }

    public class MeetingRequestModel
    {
        public string Topic { get; set; }
        public DateTime StartTime { get; set; }
        public int Duration { get; set; } = 45;
    }
}
