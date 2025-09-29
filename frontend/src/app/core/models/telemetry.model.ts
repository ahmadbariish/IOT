export interface TelemetryData {
  deviceId: string;
  deviceName: string;
  temperature: number;
  humidity: number;
  co2Level: number;
  timestamp: string;
  status: DeviceStatus;
}

export interface Device {
  id: string;
  name: string;
  status: DeviceStatus;
  lastSeen: string;
  averageTemperature: number;
  averageHumidity: number;
  averageCo2: number;
  isEnabled: boolean;
}

export interface Alert {
  id: string;
  deviceId: string;
  deviceName: string;
  type: AlertType;
  message: string;
  timestamp: string;
  isRead: boolean;
}

export interface ThresholdSettings {
  temperatureMin: number;
  temperatureMax: number;
  humidityMin: number;
  humidityMax: number;
  co2Min: number;
  co2Max: number;
}

export interface User {
  id: string;
  username: string;
  role: UserRole;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export enum DeviceStatus {
  Online = 'Online',
  Offline = 'Offline',
  Warning = 'Warning',
  Critical = 'Critical'
}

export enum AlertType {
  TemperatureHigh = 'TemperatureHigh',
  TemperatureLow = 'TemperatureLow',
  HumidityHigh = 'HumidityHigh',
  HumidityLow = 'HumidityLow',
  Co2High = 'Co2High',
  Co2Low = 'Co2Low',
  DeviceOffline = 'DeviceOffline',
  DeviceOnline = 'DeviceOnline'
}

export enum UserRole {
  Admin = 'Admin',
  Operator = 'Operator'
}
