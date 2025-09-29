import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { TelemetryData, Device, Alert, ThresholdSettings } from '../models/telemetry.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class TelemetryService {
  private readonly API_URL = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getLatestTelemetry(deviceId: string): Observable<TelemetryData> {
    return this.http.get<TelemetryData>(`${this.API_URL}/telemetry/latest/${deviceId}`);
  }

  getTelemetryHistory(deviceId: string, count: number = 100): Observable<TelemetryData[]> {
    return this.http.get<TelemetryData[]>(`${this.API_URL}/telemetry/history/${deviceId}?count=${count}`);
  }

  getDevices(): Observable<Device[]> {
    return this.http.get<Device[]>(`${this.API_URL}/telemetry/devices`);
  }

  getDevice(deviceId: string): Observable<Device> {
    return this.http.get<Device>(`${this.API_URL}/telemetry/devices/${deviceId}`);
  }

  updateDeviceStatus(deviceId: string, status: string): Observable<void> {
    return this.http.put<void>(`${this.API_URL}/telemetry/devices/${deviceId}/status`, status);
  }

  getAlerts(): Observable<Alert[]> {
    return this.http.get<Alert[]>(`${this.API_URL}/telemetry/alerts`);
  }

  markAlertAsRead(alertId: string): Observable<void> {
    return this.http.put<void>(`${this.API_URL}/telemetry/alerts/${alertId}/read`, {});
  }

  getThresholdSettings(): Observable<ThresholdSettings> {
    return this.http.get<ThresholdSettings>(`${this.API_URL}/telemetry/thresholds`);
  }

  updateThresholdSettings(settings: ThresholdSettings): Observable<void> {
    return this.http.put<void>(`${this.API_URL}/telemetry/thresholds`, settings);
  }
}
