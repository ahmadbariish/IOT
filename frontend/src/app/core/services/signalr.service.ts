import { Injectable } from '@angular/core';
import { HubConnection, HubConnectionBuilder, HubConnectionState } from '@microsoft/signalr';
import { BehaviorSubject, Observable, Subject } from 'rxjs';
import { TelemetryData, Alert, DeviceStatus } from '../models/telemetry.model';
import { AuthService } from './auth.service';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class SignalRService {
  private hubConnection!: HubConnection;
  private telemetrySubject = new Subject<TelemetryData>();
  private alertSubject = new Subject<Alert>();
  private deviceStatusSubject = new Subject<{ deviceId: string; status: DeviceStatus }>();
  private connectionStateSubject = new BehaviorSubject<HubConnectionState>(HubConnectionState.Disconnected);

  public telemetry$ = this.telemetrySubject.asObservable();
  public alerts$ = this.alertSubject.asObservable();
  public deviceStatusUpdates$ = this.deviceStatusSubject.asObservable();
  public connectionState$ = this.connectionStateSubject.asObservable();

  constructor(private authService: AuthService) {
    this.initializeConnection();
  }

  private initializeConnection(): void {
    const token = this.authService.getToken();
    if (!token) {
      console.warn('لا يوجد رمز مصادقة متاح لاتصال SignalR');
      return;
    }

    this.hubConnection = new HubConnectionBuilder()
      .withUrl(`${environment.apiUrl}/telemetryHub`, {
        accessTokenFactory: () => token
      })
      .withAutomaticReconnect([0, 2000, 10000, 30000])
      .build();

    this.setupEventHandlers();
  }

  private setupEventHandlers(): void {
    this.hubConnection.on('ReceiveTelemetry', (telemetry: TelemetryData) => {
      this.telemetrySubject.next(telemetry);
    });

    this.hubConnection.on('ReceiveAlert', (alert: Alert) => {
      this.alertSubject.next(alert);
    });

    this.hubConnection.on('ReceiveDeviceStatusUpdate', (deviceId: string, status: DeviceStatus) => {
      this.deviceStatusSubject.next({ deviceId, status });
    });

    this.hubConnection.onclose((error) => {
      console.error('انقطع اتصال SignalR:', error);
      this.connectionStateSubject.next(HubConnectionState.Disconnected);
    });

    this.hubConnection.onreconnecting((error) => {
      console.log('إعادة الاتصال بـ SignalR...', error);
      this.connectionStateSubject.next(HubConnectionState.Reconnecting);
    });

    this.hubConnection.onreconnected((connectionId) => {
      console.log('تم إعادة الاتصال بـ SignalR:', connectionId);
      this.connectionStateSubject.next(HubConnectionState.Connected);
    });
  }

  async startConnection(): Promise<void> {
    if (this.hubConnection.state === HubConnectionState.Connected) {
      return;
    }

    try {
      await this.hubConnection.start();
      this.connectionStateSubject.next(HubConnectionState.Connected);
      console.log('تم الاتصال بـ SignalR بنجاح');
    } catch (error) {
      console.error('فشل في الاتصال بـ SignalR:', error);
      this.connectionStateSubject.next(HubConnectionState.Disconnected);
      throw error;
    }
  }

  async stopConnection(): Promise<void> {
    if (this.hubConnection.state === HubConnectionState.Disconnected) {
      return;
    }

    try {
      await this.hubConnection.stop();
      this.connectionStateSubject.next(HubConnectionState.Disconnected);
      console.log('تم قطع الاتصال بـ SignalR');
    } catch (error) {
      console.error('خطأ في قطع الاتصال بـ SignalR:', error);
    }
  }

  async joinDeviceGroup(deviceId: string): Promise<void> {
    if (this.hubConnection.state === HubConnectionState.Connected) {
      await this.hubConnection.invoke('JoinDeviceGroup', deviceId);
    }
  }

  async leaveDeviceGroup(deviceId: string): Promise<void> {
    if (this.hubConnection.state === HubConnectionState.Connected) {
      await this.hubConnection.invoke('LeaveDeviceGroup', deviceId);
    }
  }

  isConnected(): boolean {
    return this.hubConnection?.state === HubConnectionState.Connected;
  }

  getConnectionState(): HubConnectionState {
    return this.hubConnection?.state || HubConnectionState.Disconnected;
  }
}
