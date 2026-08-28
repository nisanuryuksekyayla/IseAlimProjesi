using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace IseAlim.API.Models
{
    public class SystemLog
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int Id { get; set; }
        
        public DateTime Timestamp { get; set; } = DateTime.UtcNow;
        
        public string Level { get; set; } = string.Empty;
        
        public string RequestPath { get; set; } = string.Empty;
        
        public string HttpMethod { get; set; } = string.Empty;
        
        public int StatusCode { get; set; }
        
        public string Message { get; set; } = string.Empty;
        
        public string? Exception { get; set; }
        
        public long? ResponseTimeMs { get; set; }
    }
}
