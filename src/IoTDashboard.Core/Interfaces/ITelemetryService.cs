using IoTDashboard.Core.Models;

namespace IoTDashboard.Core.Interfaces;

public interface ITelemetryService
{
    Task<TelemetryData> GetLatestTelemetryAsync(string deviceId);
    Task<IEnumerable<TelemetryData>> GetTelemetryHistoryAsync(string deviceId, int count = 100);
    Task<IEnumerable<Device>> GetDevicesAsync();
    Task<Device?> GetDeviceAsync(string deviceId);
    Task UpdateDeviceStatusAsync(string deviceId, DeviceStatus status);
    Task<IEnumerable<Alert>> GetAlertsAsync();
    Task<Alert> CreateAlertAsync(Alert alert);
    Task MarkAlertAsReadAsync(string alertId);
    Task<ThresholdSettings> GetThresholdSettingsAsync();
    Task UpdateThresholdSettingsAsync(ThresholdSettings settings);
}

public interface ITelemetryHub
{
    Task SendTelemetryUpdate(TelemetryData telemetry);
    Task SendAlert(Alert alert);
    Task SendDeviceStatusUpdate(string deviceId, DeviceStatus status);
}
