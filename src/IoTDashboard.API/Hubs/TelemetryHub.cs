using IoTDashboard.Core.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;

namespace IoTDashboard.API.Hubs;

[Authorize]
public class TelemetryHub : Hub, ITelemetryHub
{
    private readonly ILogger<TelemetryHub> _logger;

    public TelemetryHub(ILogger<TelemetryHub> logger)
    {
        _logger = logger;
    }

    public async Task SendTelemetryUpdate(Core.Models.TelemetryData telemetry)
    {
        await Clients.All.SendAsync("ReceiveTelemetry", telemetry);
        _logger.LogInformation("تم إرسال بيانات الاستشعار للجهاز: {DeviceId}", telemetry.DeviceId);
    }

    public async Task SendAlert(Core.Models.Alert alert)
    {
        await Clients.All.SendAsync("ReceiveAlert", alert);
        _logger.LogInformation("تم إرسال تنبيه للجهاز: {DeviceId}", alert.DeviceId);
    }

    public async Task SendDeviceStatusUpdate(string deviceId, Core.Models.DeviceStatus status)
    {
        await Clients.All.SendAsync("ReceiveDeviceStatusUpdate", deviceId, status);
        _logger.LogInformation("تم تحديث حالة الجهاز: {DeviceId} إلى {Status}", deviceId, status);
    }

    public override async Task OnConnectedAsync()
    {
        _logger.LogInformation("عميل متصل: {ConnectionId}", Context.ConnectionId);
        await base.OnConnectedAsync();
    }

    public override async Task OnDisconnectedAsync(Exception? exception)
    {
        _logger.LogInformation("عميل منقطع: {ConnectionId}", Context.ConnectionId);
        await base.OnDisconnectedAsync(exception);
    }

    public async Task JoinDeviceGroup(string deviceId)
    {
        await Groups.AddToGroupAsync(Context.ConnectionId, $"Device_{deviceId}");
        _logger.LogInformation("العميل {ConnectionId} انضم لمجموعة الجهاز {DeviceId}", Context.ConnectionId, deviceId);
    }

    public async Task LeaveDeviceGroup(string deviceId)
    {
        await Groups.RemoveFromGroupAsync(Context.ConnectionId, $"Device_{deviceId}");
        _logger.LogInformation("العميل {ConnectionId} غادر مجموعة الجهاز {DeviceId}", Context.ConnectionId, deviceId);
    }
}
