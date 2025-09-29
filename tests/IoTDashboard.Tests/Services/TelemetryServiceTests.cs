using IoTDashboard.Core.Models;
using IoTDashboard.Infrastructure.Services;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Logging;
using Xunit;

namespace IoTDashboard.Tests.Services;

public class TelemetryServiceTests
{
    private readonly IMemoryCache _cache;
    private readonly ILogger<TelemetryService> _logger;
    private readonly TelemetryService _service;

    public TelemetryServiceTests()
    {
        _cache = new MemoryCache(new MemoryCacheOptions());
        _logger = new LoggerFactory().CreateLogger<TelemetryService>();
        _service = new TelemetryService(_cache, _logger);
    }

    [Fact]
    public async Task GetDevicesAsync_ShouldReturnDevices()
    {
        // Act
        var devices = await _service.GetDevicesAsync();

        // Assert
        Assert.NotNull(devices);
        Assert.NotEmpty(devices);
        Assert.True(devices.Count() >= 5); // Should have at least 5 mock devices
    }

    [Fact]
    public async Task GetDeviceAsync_WithValidId_ShouldReturnDevice()
    {
        // Arrange
        var deviceId = "device_001";

        // Act
        var device = await _service.GetDeviceAsync(deviceId);

        // Assert
        Assert.NotNull(device);
        Assert.Equal(deviceId, device.Id);
    }

    [Fact]
    public async Task GetDeviceAsync_WithInvalidId_ShouldReturnNull()
    {
        // Arrange
        var deviceId = "invalid_device";

        // Act
        var device = await _service.GetDeviceAsync(deviceId);

        // Assert
        Assert.Null(device);
    }

    [Fact]
    public async Task GetLatestTelemetryAsync_ShouldReturnTelemetryData()
    {
        // Arrange
        var deviceId = "device_001";

        // Act
        var telemetry = await _service.GetLatestTelemetryAsync(deviceId);

        // Assert
        Assert.NotNull(telemetry);
        Assert.Equal(deviceId, telemetry.DeviceId);
        Assert.True(telemetry.Temperature >= 0);
        Assert.True(telemetry.Humidity >= 0 && telemetry.Humidity <= 100);
        Assert.True(telemetry.Co2Level >= 0);
    }

    [Fact]
    public async Task GetTelemetryHistoryAsync_ShouldReturnHistory()
    {
        // Arrange
        var deviceId = "device_001";
        var count = 10;

        // Act
        var history = await _service.GetTelemetryHistoryAsync(deviceId, count);

        // Assert
        Assert.NotNull(history);
        Assert.True(history.Count() <= count);
    }

    [Fact]
    public async Task GetThresholdSettingsAsync_ShouldReturnDefaultSettings()
    {
        // Act
        var settings = await _service.GetThresholdSettingsAsync();

        // Assert
        Assert.NotNull(settings);
        Assert.Equal(15.0, settings.TemperatureMin);
        Assert.Equal(35.0, settings.TemperatureMax);
        Assert.Equal(30.0, settings.HumidityMin);
        Assert.Equal(80.0, settings.HumidityMax);
        Assert.Equal(300.0, settings.Co2Min);
        Assert.Equal(1000.0, settings.Co2Max);
    }

    [Fact]
    public async Task UpdateThresholdSettingsAsync_ShouldUpdateSettings()
    {
        // Arrange
        var newSettings = new ThresholdSettings
        {
            TemperatureMin = 10.0,
            TemperatureMax = 40.0,
            HumidityMin = 20.0,
            HumidityMax = 90.0,
            Co2Min = 200.0,
            Co2Max = 1200.0
        };

        // Act
        await _service.UpdateThresholdSettingsAsync(newSettings);
        var updatedSettings = await _service.GetThresholdSettingsAsync();

        // Assert
        Assert.Equal(newSettings.TemperatureMin, updatedSettings.TemperatureMin);
        Assert.Equal(newSettings.TemperatureMax, updatedSettings.TemperatureMax);
        Assert.Equal(newSettings.HumidityMin, updatedSettings.HumidityMin);
        Assert.Equal(newSettings.HumidityMax, updatedSettings.HumidityMax);
        Assert.Equal(newSettings.Co2Min, updatedSettings.Co2Min);
        Assert.Equal(newSettings.Co2Max, updatedSettings.Co2Max);
    }

    [Fact]
    public async Task CreateAlertAsync_ShouldCreateAlert()
    {
        // Arrange
        var alert = new Alert
        {
            DeviceId = "device_001",
            DeviceName = "Test Device",
            Type = AlertType.TemperatureHigh,
            Message = "Test alert message"
        };

        // Act
        var createdAlert = await _service.CreateAlertAsync(alert);

        // Assert
        Assert.NotNull(createdAlert);
        Assert.NotEmpty(createdAlert.Id);
        Assert.Equal(alert.DeviceId, createdAlert.DeviceId);
        Assert.Equal(alert.Message, createdAlert.Message);
    }

    [Fact]
    public async Task GetAlertsAsync_ShouldReturnAlerts()
    {
        // Arrange
        var alert = new Alert
        {
            DeviceId = "device_001",
            DeviceName = "Test Device",
            Type = AlertType.TemperatureHigh,
            Message = "Test alert message"
        };
        await _service.CreateAlertAsync(alert);

        // Act
        var alerts = await _service.GetAlertsAsync();

        // Assert
        Assert.NotNull(alerts);
        Assert.Contains(alerts, a => a.DeviceId == alert.DeviceId);
    }

    [Fact]
    public async Task MarkAlertAsReadAsync_ShouldMarkAlertAsRead()
    {
        // Arrange
        var alert = new Alert
        {
            DeviceId = "device_001",
            DeviceName = "Test Device",
            Type = AlertType.TemperatureHigh,
            Message = "Test alert message"
        };
        var createdAlert = await _service.CreateAlertAsync(alert);

        // Act
        await _service.MarkAlertAsReadAsync(createdAlert.Id);
        var alerts = await _service.GetAlertsAsync();
        var updatedAlert = alerts.FirstOrDefault(a => a.Id == createdAlert.Id);

        // Assert
        Assert.NotNull(updatedAlert);
        Assert.True(updatedAlert.IsRead);
    }
}
