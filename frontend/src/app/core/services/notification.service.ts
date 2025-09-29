import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Alert } from '../models/telemetry.model';

export interface Notification {
  id: string;
  type: 'success' | 'warning' | 'error' | 'info';
  title: string;
  message: string;
  timestamp: Date;
  duration?: number;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private notificationsSubject = new BehaviorSubject<Notification[]>([]);
  public notifications$ = this.notificationsSubject.asObservable();

  constructor() {
    this.requestNotificationPermission();
  }

  private async requestNotificationPermission(): Promise<void> {
    if ('Notification' in window && Notification.permission === 'default') {
      await Notification.requestPermission();
    }
  }

  showNotification(notification: Omit<Notification, 'id' | 'timestamp'>): void {
    const newNotification: Notification = {
      ...notification,
      id: this.generateId(),
      timestamp: new Date()
    };

    const currentNotifications = this.notificationsSubject.value;
    this.notificationsSubject.next([newNotification, ...currentNotifications]);

    // Show browser notification if permission is granted
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(notification.title, {
        body: notification.message,
        icon: '/assets/icon-192x192.png'
      });
    }

    // Auto remove notification after duration
    const duration = notification.duration || 5000;
    setTimeout(() => {
      this.removeNotification(newNotification.id);
    }, duration);
  }

  showSuccess(title: string, message: string, duration?: number): void {
    this.showNotification({ type: 'success', title, message, duration });
  }

  showWarning(title: string, message: string, duration?: number): void {
    this.showNotification({ type: 'warning', title, message, duration });
  }

  showError(title: string, message: string, duration?: number): void {
    this.showNotification({ type: 'error', title, message, duration });
  }

  showInfo(title: string, message: string, duration?: number): void {
    this.showNotification({ type: 'info', title, message, duration });
  }

  showAlertNotification(alert: Alert): void {
    const alertType = this.getAlertType(alert.type);
    this.showNotification({
      type: alertType,
      title: `تنبيه من ${alert.deviceName}`,
      message: alert.message,
      duration: 10000
    });
  }

  removeNotification(id: string): void {
    const currentNotifications = this.notificationsSubject.value;
    const filteredNotifications = currentNotifications.filter(n => n.id !== id);
    this.notificationsSubject.next(filteredNotifications);
  }

  clearAllNotifications(): void {
    this.notificationsSubject.next([]);
  }

  private generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }

  private getAlertType(alertType: string): 'success' | 'warning' | 'error' | 'info' {
    switch (alertType) {
      case 'TemperatureHigh':
      case 'TemperatureLow':
      case 'HumidityHigh':
      case 'HumidityLow':
      case 'Co2High':
      case 'Co2Low':
        return 'warning';
      case 'DeviceOffline':
        return 'error';
      case 'DeviceOnline':
        return 'success';
      default:
        return 'info';
    }
  }
}
