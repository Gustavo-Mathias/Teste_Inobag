export interface DispenserConfig {
  host: string;
  port: number;
  name: string;
}

export type DeliveryPosition = 'A1' | 'A2' | 'B1' | 'B2';

export type DeliveryState = 'idle' | 'loading' | 'success' | 'error';

export interface DeliveryRequest {
  position: string;
  quantity: number;
  host: string;
  port: number;
  name: string;
}

export interface DeliveryResponse {
  success: boolean;
  message: string;
  externalStatusCode: number;
  rawData?: string;
}

export type WebSocketConnectionStatus = 'connected' | 'disconnected' | 'reconnecting';

export interface DeliveryItem {
  item_literal: string;
  detected: boolean;
}

export interface DeliveryEvent {
  topic: 'delivery';
  device: string;
  items: DeliveryItem[];
  value: string;
}

export interface SensorsData {
  'door-opened'?: boolean;
  'drawers-unlocked'?: boolean;
  'hatch-opened'?: boolean;
}

export interface SensorsEvent {
  topic: 'sensors';
  sensors: SensorsData;
}

export type DispenserWebSocketEvent = DeliveryEvent | SensorsEvent;

export type NotificationType = 'delivery' | 'sensor' | 'info' | 'error';

export interface Notification {
  id: string;
  message: string;
  timestamp: Date;
  type: NotificationType;
}
