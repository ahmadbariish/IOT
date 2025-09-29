using IoTDashboard.Core.Interfaces;
using IoTDashboard.Core.Models;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Logging;

namespace IoTDashboard.Infrastructure.Services;

public class TelemetryService : ITelemetryService
{
    private readonly IMemoryCache _cache;
    private readonly ILogger<TelemetryService> _logger;
    private readonly Random _random = new();

    public TelemetryService(IMemoryCache cache, ILogger<TelemetryService> logger)
    {
        _cache = cache;
        _logger = logger;
    }

    public async Task<TelemetryData> GetLatestTelemetryAsync(string deviceId)
    {
        var key = $"telemetry_{deviceId}";
        if (_cache.TryGetValue(key, out TelemetryData? telemetry))
        {
            return telemetry!;
        }

        // Generate mock data if not in cache
        return await GenerateMockTelemetryAsync(deviceId);
    }

    public async Task<IEnumerable<TelemetryData>> GetTelemetryHistoryAsync(string deviceId, int count = 100)
    {
        var key = $"history_{deviceId}";
        if (_cache.TryGetValue(key, out List<TelemetryData>? history))
        {
            return history!.Take(count);
        }

        // Generate mock history
        var mockHistory = new List<TelemetryData>();
        for (int i = 0; i < count; i++)
        {
            var telemetry = await GenerateMockTelemetryAsync(deviceId, DateTime.UtcNow.AddMinutes(-i));
            mockHistory.Add(telemetry);
        }

        _cache.Set(key, mockHistory, TimeSpan.FromHours(1));
        return mockHistory;
    }

    public async Task<IEnumerable<Device>> GetDevicesAsync()
    {
        var devices = new List<Device>
        {
            new() { Id = "device_001", Name = "جهاز استشعار المبنى الرئيسي", Status = DeviceStatus.Online, LastSeen = DateTime.UtcNow.AddMinutes(-1) },
            new() { Id = "device_002", Name = "جهاز استشعار الطابق الثاني", Status = DeviceStatus.Online, LastSeen = DateTime.UtcNow.AddMinutes(-2) },
            new() { Id = "device_003", Name = "جهاز استشعار المختبر", Status = DeviceStatus.Warning, LastSeen = DateTime.UtcNow.AddMinutes(-5) },
            new() { Id = "device_004", Name = "جهاز استشعار المكتبة", Status = DeviceStatus.Online, LastSeen = DateTime.UtcNow.AddMinutes(-1) },
            new() { Id = "device_005", Name = "جهاز استشعار القاعة", Status = DeviceStatus.Offline, LastSeen = DateTime.UtcNow.AddHours(-2) }
        };

        // Update with latest telemetry averages
        foreach (var device in devices)
        {
            var latestTelemetry = await GetLatestTelemetryAsync(device.Id);
            device.AverageTemperature = latestTelemetry.Temperature;
            device.AverageHumidity = latestTelemetry.Humidity;
            device.AverageCo2 = latestTelemetry.Co2Level;
        }

        return devices;
    }

    public async Task<Device?> GetDeviceAsync(string deviceId)
    {
        var devices = await GetDevicesAsync();
        return devices.FirstOrDefault(d => d.Id == deviceId);
    }

    public async Task UpdateDeviceStatusAsync(string deviceId, DeviceStatus status)
    {
        var device = await GetDeviceAsync(deviceId);
        if (device != null)
        {
            device.Status = status;
            device.LastSeen = DateTime.UtcNow;
        }
    }

    public async Task<IEnumerable<Alert>> GetAlertsAsync()
    {
        var key = "alerts";
        if (_cache.TryGetValue(key, out List<Alert>? alerts))
        {
            return alerts!;
        }

        return new List<Alert>();
    }

    public async Task<Alert> CreateAlertAsync(Alert alert)
    {
        var key = "alerts";
        var alerts = (await GetAlertsAsync()).ToList();
        alert.Id = Guid.NewGuid().ToString();
        alerts.Insert(0, alert);

        _cache.Set(key, alerts, TimeSpan.FromHours(24));
        return alert;
    }

    public async Task MarkAlertAsReadAsync(string alertId)
    {
        var key = "alerts";
        var alerts = (await GetAlertsAsync()).ToList();
        var alert = alerts.FirstOrDefault(a => a.Id == alertId);
        if (alert != null)
        {
            alert.IsRead = true;
            _cache.Set(key, alerts, TimeSpan.FromHours(24));
        }
    }

    public async Task<ThresholdSettings> GetThresholdSettingsAsync()
    {
        var key = "thresholds";
        if (_cache.TryGetValue(key, out ThresholdSettings? settings))
        {
            return settings!;
        }

        var defaultSettings = new ThresholdSettings();
        _cache.Set(key, defaultSettings, TimeSpan.FromDays(30));
        return defaultSettings;
    }

    public async Task UpdateThresholdSettingsAsync(ThresholdSettings settings)
    {
        var key = "thresholds";
        _cache.Set(key, settings, TimeSpan.FromDays(30));
    }

    private async Task<TelemetryData> GenerateMockTelemetryAsync(string deviceId, DateTime? timestamp = null)
    {
        var device = await GetDeviceAsync(deviceId);
        var deviceName = device?.Name ?? $"جهاز {deviceId}";

        // Generate realistic sensor data with some variation
        var baseTemp = 22.0 + (_random.NextDouble() - 0.5) * 10; // 17-27°C
        var baseHumidity = 50.0 + (_random.NextDouble() - 0.5) * 30; // 35-65%
        var baseCo2 = 400.0 + (_random.NextDouble() - 0.5) * 200; // 300-500 ppm

        var telemetry = new TelemetryData
        {
            DeviceId = deviceId,
            DeviceName = deviceName,
            Temperature = Math.Round(baseTemp, 1),
            Humidity = Math.Round(baseHumidity, 1),
            Co2Level = Math.Round(baseCo2, 0),
            Timestamp = timestamp ?? DateTime.UtcNow,
            Status = device?.Status ?? DeviceStatus.Online
        };

        // Cache the latest telemetry
        var cacheKey = $"telemetry_{deviceId}";
        _cache.Set(cacheKey, telemetry, TimeSpan.FromMinutes(5));

        return telemetry;
    }
}
