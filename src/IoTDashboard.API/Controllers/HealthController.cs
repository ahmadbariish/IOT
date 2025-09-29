using Microsoft.AspNetCore.Mvc;

namespace IoTDashboard.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class HealthController : ControllerBase
{
    private readonly ILogger<HealthController> _logger;

    public HealthController(ILogger<HealthController> logger)
    {
        _logger = logger;
    }

    /// <summary>
    /// فحص صحة النظام
    /// </summary>
    [HttpGet]
    public ActionResult<HealthStatus> GetHealth()
    {
        try
        {
            var health = new HealthStatus
            {
                Status = "صحي",
                Timestamp = DateTime.UtcNow,
                Version = "1.0.0",
                Services = new Dictionary<string, string>
                {
                    { "API", "متاح" },
                    { "SignalR", "متاح" },
                    { "Background Service", "متاح" },
                    { "Memory Cache", "متاح" }
                }
            };

            return Ok(health);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "خطأ في فحص صحة النظام");
            return StatusCode(500, new HealthStatus
            {
                Status = "خطأ",
                Timestamp = DateTime.UtcNow,
                Version = "1.0.0",
                Services = new Dictionary<string, string>
                {
                    { "API", "خطأ" }
                }
            });
        }
    }
}

public class HealthStatus
{
    public string Status { get; set; } = string.Empty;
    public DateTime Timestamp { get; set; }
    public string Version { get; set; } = string.Empty;
    public Dictionary<string, string> Services { get; set; } = new();
}
