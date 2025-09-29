import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { TelemetryService } from '../../core/services/telemetry.service';
import { SignalRService } from '../../core/services/signalr.service';
import { Device, DeviceStatus } from '../../core/models/telemetry.model';

@Component({
  selector: 'app-devices',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="space-y-6">
      <!-- Page Header -->
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-gray-900 dark:text-gray-100">
            إدارة الأجهزة
          </h1>
          <p class="text-gray-600 dark:text-gray-400">
            عرض وإدارة جميع أجهزة إنترنت الأشياء
          </p>
        </div>
        <div class="text-sm text-gray-500 dark:text-gray-400">
          إجمالي الأجهزة: {{ devices.length }}
        </div>
      </div>

      <!-- Devices Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div *ngFor="let device of devices" 
             class="card hover:shadow-lg transition-shadow duration-200 cursor-pointer"
             (click)="viewDeviceDetails(device.id)">
          <div class="flex items-start justify-between mb-4">
            <div class="flex-1">
              <h3 class="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-1">
                {{ device.name }}
              </h3>
              <p class="text-sm text-gray-500 dark:text-gray-400">
                ID: {{ device.id }}
              </p>
            </div>
            <span [class]="getStatusClass(device.status)">
              {{ getStatusText(device.status) }}
            </span>
          </div>

          <!-- Device Metrics -->
          <div class="space-y-3">
            <div class="flex items-center justify-between">
              <span class="text-sm text-gray-600 dark:text-gray-400">درجة الحرارة</span>
              <span class="font-medium" [class]="getTemperatureColor(device.averageTemperature)">
                {{ device.averageTemperature }}°C
              </span>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-sm text-gray-600 dark:text-gray-400">الرطوبة</span>
              <span class="font-medium" [class]="getHumidityColor(device.averageHumidity)">
                {{ device.averageHumidity }}%
              </span>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-sm text-gray-600 dark:text-gray-400">ثاني أكسيد الكربون</span>
              <span class="font-medium" [class]="getCo2Color(device.averageCo2)">
                {{ device.averageCo2 }} ppm
              </span>
            </div>
          </div>

          <!-- Last Seen -->
          <div class="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
            <div class="flex items-center justify-between">
              <span class="text-xs text-gray-500 dark:text-gray-400">آخر ظهور</span>
              <span class="text-xs text-gray-600 dark:text-gray-300">
                {{ device.lastSeen | date:'short' }}
              </span>
            </div>
          </div>

          <!-- Action Button -->
          <div class="mt-4">
            <button 
              class="w-full btn-primary text-sm"
              (click)="viewDeviceDetails(device.id); $event.stopPropagation()">
              عرض التفاصيل
            </button>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div *ngIf="devices.length === 0" class="text-center py-12">
        <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z"></path>
        </svg>
        <h3 class="mt-2 text-sm font-medium text-gray-900 dark:text-gray-100">لا توجد أجهزة</h3>
        <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">لم يتم العثور على أي أجهزة.</p>
      </div>
    </div>
  `,
  styles: []
})
export class DevicesComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  devices: Device[] = [];

  constructor(
    private telemetryService: TelemetryService,
    private signalRService: SignalRService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadDevices();
    this.setupRealTimeUpdates();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadDevices(): void {
    this.telemetryService.getDevices()
      .pipe(takeUntil(this.destroy$))
      .subscribe(devices => {
        this.devices = devices;
      });
  }

  private setupRealTimeUpdates(): void {
    // Listen to device status updates
    this.signalRService.deviceStatusUpdates$
      .pipe(takeUntil(this.destroy$))
      .subscribe(update => {
        const device = this.devices.find(d => d.id === update.deviceId);
        if (device) {
          device.status = update.status;
          device.lastSeen = new Date().toISOString();
        }
      });
  }

  viewDeviceDetails(deviceId: string): void {
    this.router.navigate(['/devices', deviceId]);
  }

  getStatusClass(status: DeviceStatus): string {
    switch (status) {
      case DeviceStatus.Online: return 'status-online';
      case DeviceStatus.Warning: return 'status-warning';
      case DeviceStatus.Critical: return 'status-critical';
      case DeviceStatus.Offline: return 'status-offline';
      default: return 'status-offline';
    }
  }

  getStatusText(status: DeviceStatus): string {
    switch (status) {
      case DeviceStatus.Online: return 'متصل';
      case DeviceStatus.Warning: return 'تحذير';
      case DeviceStatus.Critical: return 'حرج';
      case DeviceStatus.Offline: return 'غير متصل';
      default: return 'غير معروف';
    }
  }

  getTemperatureColor(temp: number): string {
    if (temp > 30) return 'text-danger-600';
    if (temp < 15) return 'text-primary-600';
    return 'text-success-600';
  }

  getHumidityColor(humidity: number): string {
    if (humidity > 70) return 'text-danger-600';
    if (humidity < 30) return 'text-warning-600';
    return 'text-success-600';
  }

  getCo2Color(co2: number): string {
    if (co2 > 800) return 'text-danger-600';
    if (co2 > 600) return 'text-warning-600';
    return 'text-success-600';
  }
}
