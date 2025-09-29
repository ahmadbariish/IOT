namespace IoTDashboard.Core.Models;

public class TelemetryData
{
    public string DeviceId { get; set; } = string.Empty;
    public string DeviceName { get; set; } = string.Empty;
    public double Temperature { get; set; }
    public double Humidity { get; set; }
    public double Co2Level { get; set; }
    public DateTime Timestamp { get; set; } = DateTime.UtcNow;
    public DeviceStatus Status { get; set; } = DeviceStatus.Online;
}

public enum DeviceStatus
{
    Online,
    Offline,
    Warning,
    Critical
}

public class Device
{
    public string Id { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public DeviceStatus Status { get; set; } = DeviceStatus.Online;
    public DateTime LastSeen { get; set; } = DateTime.UtcNow;
    public double AverageTemperature { get; set; }
    public double AverageHumidity { get; set; }
    public double AverageCo2 { get; set; }
    public bool IsEnabled { get; set; } = true;
}

public class Alert
{
    public string Id { get; set; } = string.Empty;
    public string DeviceId { get; set; } = string.Empty;
    public string DeviceName { get; set; } = string.Empty;
    public AlertType Type { get; set; }
    public string Message { get; set; } = string.Empty;
    public DateTime Timestamp { get; set; } = DateTime.UtcNow;
    public bool IsRead { get; set; } = false;
}

public enum AlertType
{
    TemperatureHigh,
    TemperatureLow,
    HumidityHigh,
    HumidityLow,
    Co2High,
    Co2Low,
    DeviceOffline,
    DeviceOnline
}

public class ThresholdSettings
{
    public double TemperatureMin { get; set; } = 15.0;
    public double TemperatureMax { get; set; } = 35.0;
    public double HumidityMin { get; set; } = 30.0;
    public double HumidityMax { get; set; } = 80.0;
    public double Co2Min { get; set; } = 300.0;
    public double Co2Max { get; set; } = 1000.0;
}

public class User
{
    public string Id { get; set; } = string.Empty;
    public string Username { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
    public UserRole Role { get; set; } = UserRole.Operator;
}

public enum UserRole
{
    Admin,
    Operator
}
