import { Component, OnInit, OnDestroy, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { Chart, ChartConfiguration, ChartOptions, registerables } from 'chart.js';
import { Subject, takeUntil } from 'rxjs';
import { TelemetryService } from '../../../core/services/telemetry.service';
import { SignalRService } from '../../../core/services/signalr.service';
import { Device, TelemetryData, DeviceStatus } from '../../../core/models/telemetry.model';

@Component({
  selector: 'app-device-details',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="space-y-6">
      <!-- Back Button -->
      <button 
        (click)="goBack()"
        class="flex items-center text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300">
        <svg class="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path>
        </svg>
        العودة إلى قائمة الأجهزة
      </button>

      <!-- Device Header -->
      <div *ngIf="device" class="card">
        <div class="flex items-start justify-between">
          <div>
            <h1 class="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
              {{ device.name }}
            </h1>
            <p class="text-gray-600 dark:text-gray-400 mb-4">
              معرف الجهاز: {{ device.id }}
            </p>
            <div class="flex items-center space-x-4 rtl:space-x-reverse">
              <span [class]="getStatusClass(device.status)">
                {{ getStatusText(device.status) }}
              </span>
              <span class="text-sm text-gray-500 dark:text-gray-400">
                آخر ظهور: {{ device.lastSeen | date:'short' }}
              </span>
            </div>
          </div>
          <div class="text-right">
            <div class="text-3xl font-bold text-primary-600 mb-1">
              {{ latestTelemetry?.temperature || device.averageTemperature }}°C
            </div>
            <div class="text-sm text-gray-500 dark:text-gray-400">درجة الحرارة الحالية</div>
          </div>
        </div>
      </div>

      <!-- Real-time Metrics -->
      <div *ngIf="device" class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <!-- Temperature -->
        <div class="card text-center">
          <h3 class="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
            درجة الحرارة
          </h3>
          <div class="text-4xl font-bold mb-2" [class]="getTemperatureColor(latestTelemetry?.temperature || device.averageTemperature)">
            {{ latestTelemetry?.temperature || device.averageTemperature }}°C
          </div>
          <div class="text-sm text-gray-600 dark:text-gray-400">
            آخر تحديث: {{ latestTelemetry?.timestamp | date:'short' || 'غير متاح' }}
          </div>
        </div>

        <!-- Humidity -->
        <div class="card text-center">
          <h3 class="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
            الرطوبة
          </h3>
          <div class="text-4xl font-bold mb-2" [class]="getHumidityColor(latestTelemetry?.humidity || device.averageHumidity)">
            {{ latestTelemetry?.humidity || device.averageHumidity }}%
          </div>
          <div class="text-sm text-gray-600 dark:text-gray-400">
            آخر تحديث: {{ latestTelemetry?.timestamp | date:'short' || 'غير متاح' }}
          </div>
        </div>

        <!-- CO2 -->
        <div class="card text-center">
          <h3 class="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
            ثاني أكسيد الكربون
          </h3>
          <div class="text-4xl font-bold mb-2" [class]="getCo2Color(latestTelemetry?.co2Level || device.averageCo2)">
            {{ latestTelemetry?.co2Level || device.averageCo2 }} ppm
          </div>
          <div class="text-sm text-gray-600 dark:text-gray-400">
            آخر تحديث: {{ latestTelemetry?.timestamp | date:'short' || 'غير متاح' }}
          </div>
        </div>
      </div>

      <!-- Charts Placeholder -->
      <div *ngIf="device" class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <!-- Temperature Chart -->
        <div class="card">
          <h3 class="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
            تاريخ درجة الحرارة
          </h3>
          <div class="chart-container bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center">
            <p class="text-gray-500 dark:text-gray-400">مخطط درجة الحرارة سيظهر هنا</p>
          </div>
        </div>

        <!-- Humidity Chart -->
        <div class="card">
          <h3 class="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
            تاريخ الرطوبة
          </h3>
          <div class="chart-container bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center">
            <p class="text-gray-500 dark:text-gray-400">مخطط الرطوبة سيظهر هنا</p>
          </div>
        </div>
      </div>

      <!-- CO2 Chart -->
      <div *ngIf="device" class="card">
        <h3 class="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
          تاريخ مستوى ثاني أكسيد الكربون
        </h3>
        <div class="chart-container bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center">
          <p class="text-gray-500 dark:text-gray-400">مخطط ثاني أكسيد الكربون سيظهر هنا</p>
        </div>
      </div>

      <!-- Loading State -->
      <div *ngIf="!device" class="text-center py-12">
        <div class="spinner mx-auto mb-4"></div>
        <p class="text-gray-600 dark:text-gray-400">جاري تحميل بيانات الجهاز...</p>
      </div>
    </div>
  `,
  styles: []
})
export class DeviceDetailsComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  device: Device | null = null;
  latestTelemetry: TelemetryData | null = null;
  deviceId: string = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private telemetryService: TelemetryService,
    private signalRService: SignalRService
  ) {}

  ngOnInit(): void {
    this.deviceId = this.route.snapshot.paramMap.get('id') || '';
    if (this.deviceId) {
      this.loadDeviceDetails();
      this.loadTelemetryHistory();
      this.setupRealTimeUpdates();
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadDeviceDetails(): void {
    this.telemetryService.getDevice(this.deviceId)
      .pipe(takeUntil(this.destroy$))
      .subscribe(device => {
        this.device = device;
      });
  }

  private loadTelemetryHistory(): void {
    this.telemetryService.getTelemetryHistory(this.deviceId, 50)
      .pipe(takeUntil(this.destroy$))
      .subscribe(history => {
        // Charts will be implemented later
        console.log('Telemetry history loaded:', history);
      });
  }

  private setupRealTimeUpdates(): void {
    // Listen to real-time telemetry updates for this device
    this.signalRService.telemetry$
      .pipe(takeUntil(this.destroy$))
      .subscribe(telemetry => {
        if (telemetry.deviceId === this.deviceId) {
          this.latestTelemetry = telemetry;
        }
      });

    // Listen to device status updates
    this.signalRService.deviceStatusUpdates$
      .pipe(takeUntil(this.destroy$))
      .subscribe(update => {
        if (update.deviceId === this.deviceId && this.device) {
          this.device.status = update.status;
          this.device.lastSeen = new Date().toISOString();
        }
      });
  }


  goBack(): void {
    this.router.navigate(['/devices']);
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
