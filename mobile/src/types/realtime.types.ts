
import { RoomCode } from './smarthome.types';

export type ConnectionStatus =
    | 'disconnected'
    | 'connecting'
    | 'connected'
    | 'error';

export type ControllerStatus =
    | 'online'
    | 'offline'
    | 'unknown';

export type RealtimePayload =
    Record<string, unknown>;

export interface MqttEnvelope<T> {
    type: string;
    data: T;
    timestamp: string;
}

export interface MqttMessage {
    room: RoomCode;
    deviceId: string;
    data: RealtimePayload;
    sensorCode?: string;
    retained: boolean;
    timestamp: string;
}

export interface MqttStatusMessage {
    room: RoomCode;
    deviceId: string;
    status: ControllerStatus;
    online: boolean;
    retained: boolean;
    timestamp: string;
}

export interface RealtimeRoom {
    room: RoomCode;
    deviceId: string;
    status: ControllerStatus;

    telemetry: RealtimePayload | null;
    state: RealtimePayload | null;
    alert: RealtimePayload | null;
    event: RealtimePayload | null;

    telemetryAt: number;
    stateAt: number;
    lastSeen: number;
}

export interface RealtimeAlert {
    room: RoomCode;
    deviceId: string;
    type: string;
    title?: string;
    message: string;
    timestamp: string;
}
