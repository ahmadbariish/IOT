import { Component, OnInit, OnDestroy, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Chart, ChartConfiguration, ChartOptions, registerables } from 'chart.js';
import { Subject, takeUntil, combineLatest } from 'rxjs';
import { TelemetryService } from '../../core/services/telemetry.service';
import { SignalRService } from '../../core/services/signalr.service';
import { NotificationService } from '../../core/services/notification.service';
import { TelemetryData, Device, Alert, DeviceStatus } from '../../core/models/telemetry.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="space-y-6">
      <!-- Page Header -->
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-gray-900 dark:text-gray-100">
            لوحة التحكم الرئيسية
          </h1>
          <p class="text-gray-600 dark:text-gray-400">
            مراقبة أجهزة إنترنت الأشياء في الوقت الفعلي
          </p>
        </div>
        <div class="text-sm text-gray-500 dark:text-gray-400">
          آخر تحديث: {{ lastUpdate | date:'short' }}
        </div>
      </div>

      <!-- Status Banner -->
      <div class="card" [class]="statusBannerClass">
        <div class="flex items-center">
          <div class="flex-shrink-0">
            <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
              <path *ngIf="globalStatus === 'OK'" fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"></path>
              <path *ngIf="globalStatus === 'Warning'" fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"></path>
              <path *ngIf="globalStatus === 'Critical'" fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd"></path>
            </svg>
          </div>
          <div class="mr-3">
            <h3 class="text-lg font-medium">{{ statusBannerTitle }}</h3>
            <p class="text-sm">{{ statusBannerMessage }}</p>
          </div>
        </div>
      </div>

      <!-- Real-time Widgets -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <!-- Temperature Gauge -->
        <div class="card">
          <h3 class="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
            درجة الحرارة
          </h3>
          <div class="text-center">
            <div class="text-4xl font-bold mb-2" [class]="temperatureColor">
              {{ latestTelemetry?.temperature || 0 }}°C
            </div>
            <div class="text-sm text-gray-600 dark:text-gray-400">
              {{ latestTelemetry?.deviceName || 'لا توجد بيانات' }}
            </div>
          </div>
        </div>

        <!-- Humidity Chart -->
        <div class="card">
          <h3 class="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
            الرطوبة
          </h3>
          <div class="chart-container">
            <canvas #humidityChart></canvas>
          </div>
        </div>

        <!-- CO2 Level -->
        <div class="card">
          <h3 class="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
            مستوى ثاني أكسيد الكربون
          </h3>
          <div class="text-center">
            <div class="text-4xl font-bold mb-2" [class]="co2Color">
              {{ latestTelemetry?.co2Level || 0 }}
            </div>
            <div class="text-sm text-gray-600 dark:text-gray-400 mb-2">
              ppm
            </div>
            <div class="flex items-center justify-center" [class]="co2TrendClass">
              <svg class="w-4 h-4 ml-1" fill="currentColor" viewBox="0 0 20 20">
                <path *ngIf="co2Trend === 'up'" fill-rule="evenodd" d="M3.293 9.707a1 1 0 010-1.414l6-6a1 1 0 011.414 0l6 6a1 1 0 01-1.414 1.414L11 5.414V17a1 1 0 11-2 0V5.414L4.707 9.707a1 1 0 01-1.414 0z" clip-rule="evenodd"></path>
                <path *ngIf="co2Trend === 'down'" fill-rule="evenodd" d="M16.707 10.293a1 1 0 010 1.414l-6 6a1 1 0 01-1.414 0l-6-6a1 1 0 111.414-1.414L9 14.586V3a1 1 0 012 0v11.586l4.293-4.293a1 1 0 011.414 0z" clip-rule="evenodd"></path>
                <path *ngIf="co2Trend === 'stable'" fill-rule="evenodd" d="M3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clip-rule="evenodd"></path>
              </svg>
              <span class="text-sm">{{ co2TrendText }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Devices Overview -->
      <div class="card">
        <h3 class="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
          نظرة عامة على الأجهزة
        </h3>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div *ngFor="let device of devices" class="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
            <div class="flex items-center justify-between mb-2">
              <h4 class="font-medium text-gray-900 dark:text-gray-100">
                {{ device.name }}
              </h4>
              <span [class]="getStatusClass(device.status)">
                {{ getStatusText(device.status) }}
              </span>
            </div>
            <div class="text-sm text-gray-600 dark:text-gray-400 space-y-1">
              <p>الحرارة: {{ device.averageTemperature }}°C</p>
              <p>الرطوبة: {{ device.averageHumidity }}%</p>
              <p>CO₂: {{ device.averageCo2 }} ppm</p>
              <p>آخر ظهور: {{ device.lastSeen | date:'short' }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Recent Alerts -->
      <div class="card">
        <h3 class="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
          التنبيهات الأخيرة
        </h3>
        <div class="space-y-3">
          <div *ngFor="let alert of recentAlerts" 
               class="p-3 border border-gray-200 dark:border-gray-700 rounded-lg"
               [class.bg-warning-50]="alert.type.includes('High') || alert.type.includes('Low')"
               [class.bg-danger-50]="alert.type.includes('Offline')"
               [class.bg-success-50]="alert.type.includes('Online')">
            <div class="flex items-start justify-between">
              <div class="flex-1">
                <p class="font-medium text-gray-900 dark:text-gray-100">
                  {{ alert.deviceName }}
                </p>
                <p class="text-sm text-gray-600 dark:text-gray-400">
                  {{ alert.message }}
                </p>
              </div>
              <span class="text-xs text-gray-500 dark:text-gray-400">
                {{ alert.timestamp | date:'short' }}
              </span>
            </div>
          </div>
          <div *ngIf="recentAlerts.length === 0" class="text-center text-gray-500 dark:text-gray-400 py-4">
            لا توجد تنبيهات حديثة
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class DashboardComponent implements OnInit, OnDestroy {
  @ViewChild('humidityChart', { static: true }) humidityChartRef!: ElementRef<HTMLCanvasElement>;
  
  private destroy$ = new Subject<void>();
  private humidityChart: Chart | null = null;

  latestTelemetry: TelemetryData | null = null;
  devices: Device[] = [];
  recentAlerts: Alert[] = [];
  lastUpdate = new Date();

  globalStatus: 'OK' | 'Warning' | 'Critical' = 'OK';
  co2Trend: 'up' | 'down' | 'stable' = 'stable';
  private previousCo2 = 0;

  constructor(
    private telemetryService: TelemetryService,
    private signalRService: SignalRService,
    private notificationService: NotificationService
  ) {
    Chart.register(...registerables);
  }

  ngOnInit(): void {
    this.initializeChart();
    this.loadInitialData();
    this.setupRealTimeUpdates();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    if (this.humidityChart) {
      this.humidityChart.destroy();
    }
  }

  private initializeChart(): void {
    const ctx = this.humidityChartRef.nativeElement.getContext('2d');
    if (ctx) {
      this.humidityChart = new Chart(ctx, {
        type: 'line',
        data: {
          labels: [],
          datasets: [{
            label: 'الرطوبة (%)',
            data: [],
            borderColor: '#3b82f6',
            backgroundColor: 'rgba(59, 130, 246, 0.1)',
            tension: 0.4,
            fill: true
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              display: false
            }
          },
          scales: {
            y: {
              beginAtZero: true,
              max: 100
            }
          }
        }
      });
    }
  }

  private loadInitialData(): void {
    // Load devices
    this.telemetryService.getDevices()
      .pipe(takeUntil(this.destroy$))
      .subscribe(devices => {
        this.devices = devices;
        this.updateGlobalStatus();
      });

    // Load recent alerts
    this.telemetryService.getAlerts()
      .pipe(takeUntil(this.destroy$))
      .subscribe(alerts => {
        this.recentAlerts = alerts.slice(0, 5);
      });
  }

  private setupRealTimeUpdates(): void {
    // Listen to real-time telemetry updates
    this.signalRService.telemetry$
      .pipe(takeUntil(this.destroy$))
      .subscribe(telemetry => {
        this.latestTelemetry = telemetry;
        this.lastUpdate = new Date();
        this.updateHumidityChart(telemetry);
        this.updateCo2Trend(telemetry.co2Level);
        this.updateGlobalStatus();
      });

    // Listen to alerts
    this.signalRService.alerts$
      .pipe(takeUntil(this.destroy$))
      .subscribe(alert => {
        this.notificationService.showAlertNotification(alert);
        this.recentAlerts.unshift(alert);
        if (this.recentAlerts.length > 5) {
          this.recentAlerts = this.recentAlerts.slice(0, 5);
        }
      });
  }

  private updateHumidityChart(telemetry: TelemetryData): void {
    if (!this.humidityChart) return;
    
    const now = new Date();
    const timeLabel = now.toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' });
    
    this.humidityChart.data.labels!.push(timeLabel);
    this.humidityChart.data.datasets[0].data.push(telemetry.humidity);

    // Keep only last 10 data points
    if (this.humidityChart.data.labels!.length > 10) {
      this.humidityChart.data.labels!.shift();
      this.humidityChart.data.datasets[0].data.shift();
    }

    this.humidityChart.update('none');
  }

  private updateCo2Trend(currentCo2: number): void {
    if (this.previousCo2 > 0) {
      const diff = currentCo2 - this.previousCo2;
      if (diff > 10) {
        this.co2Trend = 'up';
      } else if (diff < -10) {
        this.co2Trend = 'down';
      } else {
        this.co2Trend = 'stable';
      }
    }
    this.previousCo2 = currentCo2;
  }

  private updateGlobalStatus(): void {
    if (this.devices.length === 0) return;

    const criticalDevices = this.devices.filter(d => d.status === DeviceStatus.Critical).length;
    const warningDevices = this.devices.filter(d => d.status === DeviceStatus.Warning).length;
    const offlineDevices = this.devices.filter(d => d.status === DeviceStatus.Offline).length;

    if (criticalDevices > 0) {
      this.globalStatus = 'Critical';
    } else if (warningDevices > 0 || offlineDevices > 0) {
      this.globalStatus = 'Warning';
    } else {
      this.globalStatus = 'OK';
    }
  }

  get temperatureColor(): string {
    if (!this.latestTelemetry) return 'text-gray-500';
    const temp = this.latestTelemetry.temperature;
    if (temp > 30) return 'text-danger-600';
    if (temp < 15) return 'text-primary-600';
    return 'text-success-600';
  }

  get co2Color(): string {
    if (!this.latestTelemetry) return 'text-gray-500';
    const co2 = this.latestTelemetry.co2Level;
    if (co2 > 800) return 'text-danger-600';
    if (co2 > 600) return 'text-warning-600';
    return 'text-success-600';
  }

  get co2TrendClass(): string {
    switch (this.co2Trend) {
      case 'up': return 'text-danger-600';
      case 'down': return 'text-success-600';
      default: return 'text-gray-600';
    }
  }

  get co2TrendText(): string {
    switch (this.co2Trend) {
      case 'up': return 'في ارتفاع';
      case 'down': return 'في انخفاض';
      default: return 'مستقر';
    }
  }

  get statusBannerClass(): string {
    switch (this.globalStatus) {
      case 'OK': return 'bg-success-50 border-success-200 text-success-800 dark:bg-success-900 dark:border-success-700 dark:text-success-200';
      case 'Warning': return 'bg-warning-50 border-warning-200 text-warning-800 dark:bg-warning-900 dark:border-warning-700 dark:text-warning-200';
      case 'Critical': return 'bg-danger-50 border-danger-200 text-danger-800 dark:bg-danger-900 dark:border-danger-700 dark:text-danger-200';
      default: return 'bg-gray-50 border-gray-200 text-gray-800 dark:bg-gray-900 dark:border-gray-700 dark:text-gray-200';
    }
  }

  get statusBannerTitle(): string {
    switch (this.globalStatus) {
      case 'OK': return 'جميع الأنظمة تعمل بشكل طبيعي';
      case 'Warning': return 'تحذير: بعض الأنظمة تحتاج إلى انتباه';
      case 'Critical': return 'حالة حرجة: تدخل فوري مطلوب';
      default: return 'حالة غير معروفة';
    }
  }

  get statusBannerMessage(): string {
    const onlineDevices = this.devices.filter(d => d.status === DeviceStatus.Online).length;
    const totalDevices = this.devices.length;
    return `${onlineDevices} من ${totalDevices} جهاز متصل`;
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
}
