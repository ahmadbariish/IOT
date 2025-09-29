import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { TelemetryService } from '../../core/services/telemetry.service';
import { NotificationService } from '../../core/services/notification.service';
import { ThresholdSettings } from '../../core/models/telemetry.model';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="space-y-6">
      <!-- Page Header -->
      <div>
        <h1 class="text-2xl font-bold text-gray-900 dark:text-gray-100">
          الإعدادات
        </h1>
        <p class="text-gray-600 dark:text-gray-400">
          إدارة إعدادات النظام وحدود التنبيهات
        </p>
      </div>

      <!-- Threshold Settings -->
      <div class="card">
        <div class="mb-6">
          <h2 class="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
            إعدادات حدود التنبيهات
          </h2>
          <p class="text-sm text-gray-600 dark:text-gray-400">
            قم بتعديل الحدود الدنيا والعليا لتنبيهات أجهزة الاستشعار
          </p>
        </div>

        <form [formGroup]="thresholdForm" (ngSubmit)="onSubmit()" class="space-y-6">
          <!-- Temperature Settings -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label for="temperatureMin" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                الحد الأدنى لدرجة الحرارة (°C)
              </label>
              <input
                id="temperatureMin"
                type="number"
                step="0.1"
                formControlName="temperatureMin"
                class="input-field"
                placeholder="15.0">
              <div *ngIf="thresholdForm.get('temperatureMin')?.invalid && thresholdForm.get('temperatureMin')?.touched" 
                   class="mt-1 text-sm text-danger-600">
                الحد الأدنى لدرجة الحرارة مطلوب
              </div>
            </div>

            <div>
              <label for="temperatureMax" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                الحد الأقصى لدرجة الحرارة (°C)
              </label>
              <input
                id="temperatureMax"
                type="number"
                step="0.1"
                formControlName="temperatureMax"
                class="input-field"
                placeholder="35.0">
              <div *ngIf="thresholdForm.get('temperatureMax')?.invalid && thresholdForm.get('temperatureMax')?.touched" 
                   class="mt-1 text-sm text-danger-600">
                الحد الأقصى لدرجة الحرارة مطلوب
              </div>
            </div>
          </div>

          <!-- Humidity Settings -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label for="humidityMin" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                الحد الأدنى للرطوبة (%)
              </label>
              <input
                id="humidityMin"
                type="number"
                step="0.1"
                formControlName="humidityMin"
                class="input-field"
                placeholder="30.0">
              <div *ngIf="thresholdForm.get('humidityMin')?.invalid && thresholdForm.get('humidityMin')?.touched" 
                   class="mt-1 text-sm text-danger-600">
                الحد الأدنى للرطوبة مطلوب
              </div>
            </div>

            <div>
              <label for="humidityMax" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                الحد الأقصى للرطوبة (%)
              </label>
              <input
                id="humidityMax"
                type="number"
                step="0.1"
                formControlName="humidityMax"
                class="input-field"
                placeholder="80.0">
              <div *ngIf="thresholdForm.get('humidityMax')?.invalid && thresholdForm.get('humidityMax')?.touched" 
                   class="mt-1 text-sm text-danger-600">
                الحد الأقصى للرطوبة مطلوب
              </div>
            </div>
          </div>

          <!-- CO2 Settings -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label for="co2Min" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                الحد الأدنى لثاني أكسيد الكربون (ppm)
              </label>
              <input
                id="co2Min"
                type="number"
                step="1"
                formControlName="co2Min"
                class="input-field"
                placeholder="300">
              <div *ngIf="thresholdForm.get('co2Min')?.invalid && thresholdForm.get('co2Min')?.touched" 
                   class="mt-1 text-sm text-danger-600">
                الحد الأدنى لثاني أكسيد الكربون مطلوب
              </div>
            </div>

            <div>
              <label for="co2Max" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                الحد الأقصى لثاني أكسيد الكربون (ppm)
              </label>
              <input
                id="co2Max"
                type="number"
                step="1"
                formControlName="co2Max"
                class="input-field"
                placeholder="1000">
              <div *ngIf="thresholdForm.get('co2Max')?.invalid && thresholdForm.get('co2Max')?.touched" 
                   class="mt-1 text-sm text-danger-600">
                الحد الأقصى لثاني أكسيد الكربون مطلوب
              </div>
            </div>
          </div>

          <!-- Form Actions -->
          <div class="flex items-center justify-end space-x-4 rtl:space-x-reverse pt-6 border-t border-gray-200 dark:border-gray-700">
            <button
              type="button"
              (click)="resetForm()"
              class="btn-secondary">
              إعادة تعيين
            </button>
            <button
              type="submit"
              [disabled]="thresholdForm.invalid || isLoading"
              class="btn-primary disabled:opacity-50 disabled:cursor-not-allowed">
              <span *ngIf="!isLoading">حفظ الإعدادات</span>
              <span *ngIf="isLoading" class="flex items-center">
                <div class="spinner mr-2"></div>
                جاري الحفظ...
              </span>
            </button>
          </div>
        </form>
      </div>

      <!-- Current Settings Display -->
      <div class="card">
        <h2 class="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
          الإعدادات الحالية
        </h2>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div class="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <h3 class="font-medium text-gray-900 dark:text-gray-100 mb-2">درجة الحرارة</h3>
            <div class="text-sm text-gray-600 dark:text-gray-400">
              <p>الحد الأدنى: {{ currentSettings.temperatureMin }}°C</p>
              <p>الحد الأقصى: {{ currentSettings.temperatureMax }}°C</p>
            </div>
          </div>
          <div class="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <h3 class="font-medium text-gray-900 dark:text-gray-100 mb-2">الرطوبة</h3>
            <div class="text-sm text-gray-600 dark:text-gray-400">
              <p>الحد الأدنى: {{ currentSettings.humidityMin }}%</p>
              <p>الحد الأقصى: {{ currentSettings.humidityMax }}%</p>
            </div>
          </div>
          <div class="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <h3 class="font-medium text-gray-900 dark:text-gray-100 mb-2">ثاني أكسيد الكربون</h3>
            <div class="text-sm text-gray-600 dark:text-gray-400">
              <p>الحد الأدنى: {{ currentSettings.co2Min }} ppm</p>
              <p>الحد الأقصى: {{ currentSettings.co2Max }} ppm</p>
            </div>
          </div>
        </div>
      </div>

      <!-- System Information -->
      <div class="card">
        <h2 class="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
          معلومات النظام
        </h2>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 class="font-medium text-gray-900 dark:text-gray-100 mb-2">إصدار التطبيق</h3>
            <p class="text-sm text-gray-600 dark:text-gray-400">1.0.0</p>
          </div>
          <div>
            <h3 class="font-medium text-gray-900 dark:text-gray-100 mb-2">آخر تحديث</h3>
            <p class="text-sm text-gray-600 dark:text-gray-400">{{ lastUpdate | date:'short' }}</p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class SettingsComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  thresholdForm: FormGroup;
  currentSettings: ThresholdSettings = {
    temperatureMin: 15.0,
    temperatureMax: 35.0,
    humidityMin: 30.0,
    humidityMax: 80.0,
    co2Min: 300.0,
    co2Max: 1000.0
  };
  isLoading = false;
  lastUpdate = new Date();

  constructor(
    private fb: FormBuilder,
    private telemetryService: TelemetryService,
    private notificationService: NotificationService
  ) {
    this.thresholdForm = this.fb.group({
      temperatureMin: [15.0, [Validators.required, Validators.min(-50), Validators.max(100)]],
      temperatureMax: [35.0, [Validators.required, Validators.min(-50), Validators.max(100)]],
      humidityMin: [30.0, [Validators.required, Validators.min(0), Validators.max(100)]],
      humidityMax: [80.0, [Validators.required, Validators.min(0), Validators.max(100)]],
      co2Min: [300.0, [Validators.required, Validators.min(0), Validators.max(10000)]],
      co2Max: [1000.0, [Validators.required, Validators.min(0), Validators.max(10000)]]
    });
  }

  ngOnInit(): void {
    this.loadCurrentSettings();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadCurrentSettings(): void {
    this.telemetryService.getThresholdSettings()
      .pipe(takeUntil(this.destroy$))
      .subscribe(settings => {
        this.currentSettings = settings;
        this.thresholdForm.patchValue(settings);
      });
  }

  onSubmit(): void {
    if (this.thresholdForm.valid) {
      this.isLoading = true;
      const settings = this.thresholdForm.value as ThresholdSettings;

      this.telemetryService.updateThresholdSettings(settings)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.isLoading = false;
            this.currentSettings = settings;
            this.lastUpdate = new Date();
            this.notificationService.showSuccess(
              'تم حفظ الإعدادات',
              'تم تحديث حدود التنبيهات بنجاح'
            );
          },
          error: (error) => {
            this.isLoading = false;
            console.error('خطأ في حفظ الإعدادات:', error);
          }
        });
    }
  }

  resetForm(): void {
    this.thresholdForm.patchValue(this.currentSettings);
  }
}
