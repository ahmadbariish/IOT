using IoTDashboard.Core.Interfaces;
using IoTDashboard.Core.Models;
using Microsoft.AspNetCore.SignalR;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;

namespace IoTDashboard.Infrastructure.Services;

public class TelemetryBackgroundService : BackgroundService
{
    private readonly IServiceProvider _serviceProvider;
    private readonly ILogger<TelemetryBackgroundService> _logger;
    private readonly Random _random = new();

    public TelemetryBackgroundService(IServiceProvider serviceProvider, ILogger<TelemetryBackgroundService> logger)
    {
        _serviceProvider = serviceProvider;
        _logger = logger;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        _logger.LogInformation("بدء خدمة البث المباشر للبيانات");

        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                using var scope = _serviceProvider.CreateScope();
                var telemetryService = scope.ServiceProvider.GetRequiredService<ITelemetryService>();
                var hubContext = scope.ServiceProvider.GetRequiredService<IHubContext<object>>();

                var devices = await telemetryService.GetDevicesAsync();
                var enabledDevices = devices.Where(d => d.IsEnabled).ToList();

                foreach (var device in enabledDevices)
                {
                    // Generate new telemetry data
                    var telemetry = await GenerateTelemetryForDevice(device, telemetryService);
                    
                    // Send to SignalR hub
                    await hubContext.Clients.All.SendAsync("ReceiveTelemetry", telemetry, stoppingToken);

                    // Check for alerts
                    await CheckAndCreateAlerts(telemetry, telemetryService, hubContext);
                }

                // Wait 2 seconds before next broadcast
                await Task.Delay(2000, stoppingToken);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "خطأ في خدمة البث المباشر للبيانات");
                await Task.Delay(5000, stoppingToken); // Wait longer on error
            }
        }

        _logger.LogInformation("توقف خدمة البث المباشر للبيانات");
    }

    private async Task<TelemetryData> GenerateTelemetryForDevice(Device device, ITelemetryService telemetryService)
    {
        // Get current telemetry and add some variation
        var currentTelemetry = await telemetryService.GetLatestTelemetryAsync(device.Id);
        
        // Add realistic variation to simulate real sensor behavior
        var tempVariation = (_random.NextDouble() - 0.5) * 2; // ±1°C
        var humidityVariation = (_random.NextDouble() - 0.5) * 5; // ±2.5%
        var co2Variation = (_random.NextDouble() - 0.5) * 50; // ±25 ppm

        var newTelemetry = new TelemetryData
        {
            DeviceId = device.Id,
            DeviceName = device.Name,
            Temperature = Math.Round(currentTelemetry.Temperature + tempVariation, 1),
            Humidity = Math.Round(Math.Max(0, Math.Min(100, currentTelemetry.Humidity + humidityVariation)), 1),
            Co2Level = Math.Round(Math.Max(300, currentTelemetry.Co2Level + co2Variation), 0),
            Timestamp = DateTime.UtcNow,
            Status = device.Status
        };

        return newTelemetry;
    }

    private async Task CheckAndCreateAlerts(TelemetryData telemetry, ITelemetryService telemetryService, IHubContext<object> hubContext)
    {
        var thresholds = await telemetryService.GetThresholdSettingsAsync();
        var alerts = new List<Alert>();

        // Check temperature thresholds
        if (telemetry.Temperature > thresholds.TemperatureMax)
        {
            alerts.Add(new Alert
            {
                DeviceId = telemetry.DeviceId,
                DeviceName = telemetry.DeviceName,
                Type = AlertType.TemperatureHigh,
                Message = $"درجة الحرارة مرتفعة: {telemetry.Temperature}°C (الحد الأقصى: {thresholds.TemperatureMax}°C)"
            });
        }
        else if (telemetry.Temperature < thresholds.TemperatureMin)
        {
            alerts.Add(new Alert
            {
                DeviceId = telemetry.DeviceId,
                DeviceName = telemetry.DeviceName,
                Type = AlertType.TemperatureLow,
                Message = $"درجة الحرارة منخفضة: {telemetry.Temperature}°C (الحد الأدنى: {thresholds.TemperatureMin}°C)"
            });
        }

        // Check humidity thresholds
        if (telemetry.Humidity > thresholds.HumidityMax)
        {
            alerts.Add(new Alert
            {
                DeviceId = telemetry.DeviceId,
                DeviceName = telemetry.DeviceName,
                Type = AlertType.HumidityHigh,
                Message = $"الرطوبة مرتفعة: {telemetry.Humidity}% (الحد الأقصى: {thresholds.HumidityMax}%)"
            });
        }
        else if (telemetry.Humidity < thresholds.HumidityMin)
        {
            alerts.Add(new Alert
            {
                DeviceId = telemetry.DeviceId,
                DeviceName = telemetry.DeviceName,
                Type = AlertType.HumidityLow,
                Message = $"الرطوبة منخفضة: {telemetry.Humidity}% (الحد الأدنى: {thresholds.HumidityMin}%)"
            });
        }

        // Check CO2 thresholds
        if (telemetry.Co2Level > thresholds.Co2Max)
        {
            alerts.Add(new Alert
            {
                DeviceId = telemetry.DeviceId,
                DeviceName = telemetry.DeviceName,
                Type = AlertType.Co2High,
                Message = $"مستوى ثاني أكسيد الكربون مرتفع: {telemetry.Co2Level} ppm (الحد الأقصى: {thresholds.Co2Max} ppm)"
            });
        }
        else if (telemetry.Co2Level < thresholds.Co2Min)
        {
            alerts.Add(new Alert
            {
                DeviceId = telemetry.DeviceId,
                DeviceName = telemetry.DeviceName,
                Type = AlertType.Co2Low,
                Message = $"مستوى ثاني أكسيد الكربون منخفض: {telemetry.Co2Level} ppm (الحد الأدنى: {thresholds.Co2Min} ppm)"
            });
        }

        // Create alerts and send notifications
        foreach (var alert in alerts)
        {
            await telemetryService.CreateAlertAsync(alert);
            await hubContext.Clients.All.SendAsync("ReceiveAlert", alert);
        }
    }
}
