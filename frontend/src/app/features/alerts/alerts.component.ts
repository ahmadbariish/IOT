import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject, takeUntil } from 'rxjs';
import { TelemetryService } from '../../core/services/telemetry.service';
import { SignalRService } from '../../core/services/signalr.service';
import { Alert, AlertType } from '../../core/models/telemetry.model';

@Component({
  selector: 'app-alerts',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="space-y-6">
      <!-- Page Header -->
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-gray-900 dark:text-gray-100">
            التنبيهات
          </h1>
          <p class="text-gray-600 dark:text-gray-400">
            عرض وإدارة جميع التنبيهات
          </p>
        </div>
        <div class="flex items-center space-x-4 rtl:space-x-reverse">
          <button 
            (click)="markAllAsRead()"
            class="btn-secondary text-sm"
            [disabled]="unreadAlerts.length === 0">
            تحديد الكل كمقروء
          </button>
          <div class="text-sm text-gray-500 dark:text-gray-400">
            إجمالي التنبيهات: {{ alerts.length }}
            <span *ngIf="unreadAlerts.length > 0" class="text-danger-600">
              ({{ unreadAlerts.length }} غير مقروء)
            </span>
          </div>
        </div>
      </div>

      <!-- Filter Tabs -->
      <div class="flex space-x-1 rtl:space-x-reverse bg-gray-100 dark:bg-gray-800 p-1 rounded-lg">
        <button 
          *ngFor="let filter of filters"
          (click)="setActiveFilter(filter.key)"
          class="px-4 py-2 text-sm font-medium rounded-md transition-colors duration-200"
          [class]="activeFilter === filter.key 
            ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 shadow-sm' 
            : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100'">
          {{ filter.label }}
          <span *ngIf="filter.count > 0" 
                class="mr-2 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium"
                [class]="getFilterBadgeClass(filter.key)">
            {{ filter.count }}
          </span>
        </button>
      </div>

      <!-- Alerts List -->
      <div class="space-y-4">
        <div *ngFor="let alert of filteredAlerts" 
             class="card"
             [class.bg-warning-50]="!alert.isRead && isWarningAlert(alert.type)"
             [class.bg-danger-50]="!alert.isRead && isCriticalAlert(alert.type)"
             [class.bg-success-50]="!alert.isRead && isSuccessAlert(alert.type)"
             [class.border-warning-200]="!alert.isRead && isWarningAlert(alert.type)"
             [class.border-danger-200]="!alert.isRead && isCriticalAlert(alert.type)"
             [class.border-success-200]="!alert.isRead && isSuccessAlert(alert.type)">
          
          <div class="flex items-start justify-between">
            <div class="flex items-start space-x-3 rtl:space-x-reverse">
              <!-- Alert Icon -->
              <div class="flex-shrink-0">
                <div [class]="getAlertIconClass(alert.type)">
                  <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path *ngIf="isWarningAlert(alert.type)" fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"></path>
                    <path *ngIf="isCriticalAlert(alert.type)" fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd"></path>
                    <path *ngIf="isSuccessAlert(alert.type)" fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"></path>
                  </svg>
                </div>
              </div>

              <!-- Alert Content -->
              <div class="flex-1 min-w-0">
                <div class="flex items-center space-x-2 rtl:space-x-reverse mb-1">
                  <h3 class="text-sm font-medium text-gray-900 dark:text-gray-100">
                    {{ alert.deviceName }}
                  </h3>
                  <span [class]="getAlertTypeClass(alert.type)">
                    {{ getAlertTypeText(alert.type) }}
                  </span>
                  <span *ngIf="!alert.isRead" 
                        class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-800 dark:bg-primary-900 dark:text-primary-200">
                    جديد
                  </span>
                </div>
                <p class="text-sm text-gray-600 dark:text-gray-400">
                  {{ alert.message }}
                </p>
                <p class="text-xs text-gray-500 dark:text-gray-500 mt-1">
                  {{ alert.timestamp | date:'short' }}
                </p>
              </div>
            </div>

            <!-- Actions -->
            <div class="flex items-center space-x-2 rtl:space-x-reverse">
              <button 
                *ngIf="!alert.isRead"
                (click)="markAsRead(alert.id)"
                class="text-xs text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300">
                تحديد كمقروء
              </button>
            </div>
          </div>
        </div>

        <!-- Empty State -->
        <div *ngIf="filteredAlerts.length === 0" class="text-center py-12">
          <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-5 5v-5zM4.828 7l2.586 2.586a2 2 0 002.828 0L12.828 7H4.828zM4.828 17h8l-2.586-2.586a2 2 0 00-2.828 0L4.828 17z"></path>
          </svg>
          <h3 class="mt-2 text-sm font-medium text-gray-900 dark:text-gray-100">لا توجد تنبيهات</h3>
          <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">
            {{ activeFilter === 'all' ? 'لا توجد تنبيهات في النظام' : 'لا توجد تنبيهات ' + getFilterLabel(activeFilter) }}
          </p>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class AlertsComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  alerts: Alert[] = [];
  activeFilter: string = 'all';

  filters = [
    { key: 'all', label: 'الكل', count: 0 },
    { key: 'unread', label: 'غير مقروء', count: 0 },
    { key: 'warning', label: 'تحذيرات', count: 0 },
    { key: 'critical', label: 'حرجة', count: 0 },
    { key: 'success', label: 'نجح', count: 0 }
  ];

  constructor(
    private telemetryService: TelemetryService,
    private signalRService: SignalRService
  ) {}

  ngOnInit(): void {
    this.loadAlerts();
    this.setupRealTimeUpdates();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadAlerts(): void {
    this.telemetryService.getAlerts()
      .pipe(takeUntil(this.destroy$))
      .subscribe(alerts => {
        this.alerts = alerts;
        this.updateFilterCounts();
      });
  }

  private setupRealTimeUpdates(): void {
    this.signalRService.alerts$
      .pipe(takeUntil(this.destroy$))
      .subscribe(alert => {
        this.alerts.unshift(alert);
        this.updateFilterCounts();
      });
  }

  private updateFilterCounts(): void {
    this.filters[0].count = this.alerts.length; // all
    this.filters[1].count = this.unreadAlerts.length; // unread
    this.filters[2].count = this.alerts.filter(a => this.isWarningAlert(a.type)).length; // warning
    this.filters[3].count = this.alerts.filter(a => this.isCriticalAlert(a.type)).length; // critical
    this.filters[4].count = this.alerts.filter(a => this.isSuccessAlert(a.type)).length; // success
  }

  get filteredAlerts(): Alert[] {
    switch (this.activeFilter) {
      case 'unread':
        return this.unreadAlerts;
      case 'warning':
        return this.alerts.filter(a => this.isWarningAlert(a.type));
      case 'critical':
        return this.alerts.filter(a => this.isCriticalAlert(a.type));
      case 'success':
        return this.alerts.filter(a => this.isSuccessAlert(a.type));
      default:
        return this.alerts;
    }
  }

  get unreadAlerts(): Alert[] {
    return this.alerts.filter(a => !a.isRead);
  }

  setActiveFilter(filter: string): void {
    this.activeFilter = filter;
  }

  markAsRead(alertId: string): void {
    this.telemetryService.markAlertAsRead(alertId)
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        const alert = this.alerts.find(a => a.id === alertId);
        if (alert) {
          alert.isRead = true;
          this.updateFilterCounts();
        }
      });
  }

  markAllAsRead(): void {
    const unreadAlertIds = this.unreadAlerts.map(a => a.id);
    unreadAlertIds.forEach(alertId => {
      this.markAsRead(alertId);
    });
  }

  isWarningAlert(type: AlertType): boolean {
    return type.includes('High') || type.includes('Low');
  }

  isCriticalAlert(type: AlertType): boolean {
    return type.includes('Offline');
  }

  isSuccessAlert(type: AlertType): boolean {
    return type.includes('Online');
  }

  getAlertIconClass(type: AlertType): string {
    if (this.isWarningAlert(type)) {
      return 'w-8 h-8 bg-warning-100 text-warning-600 rounded-full flex items-center justify-center';
    }
    if (this.isCriticalAlert(type)) {
      return 'w-8 h-8 bg-danger-100 text-danger-600 rounded-full flex items-center justify-center';
    }
    if (this.isSuccessAlert(type)) {
      return 'w-8 h-8 bg-success-100 text-success-600 rounded-full flex items-center justify-center';
    }
    return 'w-8 h-8 bg-gray-100 text-gray-600 rounded-full flex items-center justify-center';
  }

  getAlertTypeClass(type: AlertType): string {
    if (this.isWarningAlert(type)) {
      return 'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-warning-100 text-warning-800 dark:bg-warning-900 dark:text-warning-200';
    }
    if (this.isCriticalAlert(type)) {
      return 'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-danger-100 text-danger-800 dark:bg-danger-900 dark:text-danger-200';
    }
    if (this.isSuccessAlert(type)) {
      return 'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-success-100 text-success-800 dark:bg-success-900 dark:text-success-200';
    }
    return 'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
  }

  getAlertTypeText(type: AlertType): string {
    switch (type) {
      case 'TemperatureHigh': return 'حرارة مرتفعة';
      case 'TemperatureLow': return 'حرارة منخفضة';
      case 'HumidityHigh': return 'رطوبة مرتفعة';
      case 'HumidityLow': return 'رطوبة منخفضة';
      case 'Co2High': return 'CO₂ مرتفع';
      case 'Co2Low': return 'CO₂ منخفض';
      case 'DeviceOffline': return 'جهاز غير متصل';
      case 'DeviceOnline': return 'جهاز متصل';
      default: return 'تنبيه';
    }
  }

  getFilterLabel(filter: string): string {
    const filterObj = this.filters.find(f => f.key === filter);
    return filterObj ? filterObj.label : '';
  }

  getFilterBadgeClass(filter: string): string {
    switch (filter) {
      case 'unread': return 'bg-primary-100 text-primary-800 dark:bg-primary-900 dark:text-primary-200';
      case 'warning': return 'bg-warning-100 text-warning-800 dark:bg-warning-900 dark:text-warning-200';
      case 'critical': return 'bg-danger-100 text-danger-800 dark:bg-danger-900 dark:text-danger-200';
      case 'success': return 'bg-success-100 text-success-800 dark:bg-success-900 dark:text-success-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  }
}
