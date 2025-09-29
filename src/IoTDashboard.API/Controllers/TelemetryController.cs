using IoTDashboard.Core.Interfaces;
using IoTDashboard.Core.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace IoTDashboard.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class TelemetryController : ControllerBase
{
    private readonly ITelemetryService _telemetryService;
    private readonly ILogger<TelemetryController> _logger;

    public TelemetryController(ITelemetryService telemetryService, ILogger<TelemetryController> logger)
    {
        _telemetryService = telemetryService;
        _logger = logger;
    }

    /// <summary>
    /// الحصول على أحدث بيانات الاستشعار لجهاز معين
    /// </summary>
    [HttpGet("latest/{deviceId}")]
    public async Task<ActionResult<TelemetryData>> GetLatestTelemetry(string deviceId)
    {
        try
        {
            var telemetry = await _telemetryService.GetLatestTelemetryAsync(deviceId);
            return Ok(telemetry);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "خطأ في الحصول على أحدث بيانات الاستشعار للجهاز {DeviceId}", deviceId);
            return StatusCode(500, "خطأ داخلي في الخادم");
        }
    }

    /// <summary>
    /// الحصول على تاريخ بيانات الاستشعار لجهاز معين
    /// </summary>
    [HttpGet("history/{deviceId}")]
    public async Task<ActionResult<IEnumerable<TelemetryData>>> GetTelemetryHistory(string deviceId, [FromQuery] int count = 100)
    {
        try
        {
            var history = await _telemetryService.GetTelemetryHistoryAsync(deviceId, count);
            return Ok(history);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "خطأ في الحصول على تاريخ بيانات الاستشعار للجهاز {DeviceId}", deviceId);
            return StatusCode(500, "خطأ داخلي في الخادم");
        }
    }

    /// <summary>
    /// الحصول على قائمة جميع الأجهزة
    /// </summary>
    [HttpGet("devices")]
    public async Task<ActionResult<IEnumerable<Device>>> GetDevices()
    {
        try
        {
            var devices = await _telemetryService.GetDevicesAsync();
            return Ok(devices);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "خطأ في الحصول على قائمة الأجهزة");
            return StatusCode(500, "خطأ داخلي في الخادم");
        }
    }

    /// <summary>
    /// الحصول على تفاصيل جهاز معين
    /// </summary>
    [HttpGet("devices/{deviceId}")]
    public async Task<ActionResult<Device>> GetDevice(string deviceId)
    {
        try
        {
            var device = await _telemetryService.GetDeviceAsync(deviceId);
            if (device == null)
            {
                return NotFound($"الجهاز {deviceId} غير موجود");
            }
            return Ok(device);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "خطأ في الحصول على تفاصيل الجهاز {DeviceId}", deviceId);
            return StatusCode(500, "خطأ داخلي في الخادم");
        }
    }

    /// <summary>
    /// تحديث حالة جهاز معين
    /// </summary>
    [HttpPut("devices/{deviceId}/status")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult> UpdateDeviceStatus(string deviceId, [FromBody] DeviceStatus status)
    {
        try
        {
            await _telemetryService.UpdateDeviceStatusAsync(deviceId, status);
            return Ok();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "خطأ في تحديث حالة الجهاز {DeviceId}", deviceId);
            return StatusCode(500, "خطأ داخلي في الخادم");
        }
    }

    /// <summary>
    /// الحصول على قائمة التنبيهات
    /// </summary>
    [HttpGet("alerts")]
    public async Task<ActionResult<IEnumerable<Alert>>> GetAlerts()
    {
        try
        {
            var alerts = await _telemetryService.GetAlertsAsync();
            return Ok(alerts);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "خطأ في الحصول على قائمة التنبيهات");
            return StatusCode(500, "خطأ داخلي في الخادم");
        }
    }

    /// <summary>
    /// تحديد تنبيه كمقروء
    /// </summary>
    [HttpPut("alerts/{alertId}/read")]
    public async Task<ActionResult> MarkAlertAsRead(string alertId)
    {
        try
        {
            await _telemetryService.MarkAlertAsReadAsync(alertId);
            return Ok();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "خطأ في تحديد التنبيه {AlertId} كمقروء", alertId);
            return StatusCode(500, "خطأ داخلي في الخادم");
        }
    }

    /// <summary>
    /// الحصول على إعدادات الحدود
    /// </summary>
    [HttpGet("thresholds")]
    public async Task<ActionResult<ThresholdSettings>> GetThresholdSettings()
    {
        try
        {
            var settings = await _telemetryService.GetThresholdSettingsAsync();
            return Ok(settings);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "خطأ في الحصول على إعدادات الحدود");
            return StatusCode(500, "خطأ داخلي في الخادم");
        }
    }

    /// <summary>
    /// تحديث إعدادات الحدود
    /// </summary>
    [HttpPut("thresholds")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult> UpdateThresholdSettings([FromBody] ThresholdSettings settings)
    {
        try
        {
            await _telemetryService.UpdateThresholdSettingsAsync(settings);
            return Ok();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "خطأ في تحديث إعدادات الحدود");
            return StatusCode(500, "خطأ داخلي في الخادم");
        }
    }
}
