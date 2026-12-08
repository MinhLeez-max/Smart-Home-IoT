
export type RoomCode =
    | 'livingroom'
    | 'bedroom'
    | 'kitchen'
    | 'security'
    | 'garden';

export type DeviceMode = 'AUTO' | 'MANUAL';

export type TimeRange = '1h' | '24h' | '7d' | '30d';

export type AlertSeverity =
    | 'INFO'
    | 'WARNING'
    | 'DANGER';

export interface Room {
    RoomId: number;
    RoomName: string;
    RoomCode: RoomCode;
    Icon: string | null;
    Description: string | null;

    TotalControllers: number;
    OnlineControllers: number;
    TotalDevices: number;
    TotalSensors: number;
}

export interface Controller {
    ControllerId: number;
    ControllerCode: string;
    ControllerName: string;

    RoomId: number;
    RoomName: string;
    RoomCode: RoomCode;

    IsOnline: boolean;
    Mode: DeviceMode;
    LastSeen: string | null;
}

export interface Device {
    DeviceId: number;
    DeviceName: string;
    DeviceCode: string;
    DeviceType: string;
    Icon: string | null;

    IsControllable: boolean;

    ControllerId: number;
    ControllerCode: string;
    IsOnline: boolean;
    Mode: DeviceMode;

    RoomId: number;
    RoomName: string;
    RoomCode: RoomCode;

    StateValue: boolean | null;
    UpdatedAt: string | null;
}

export interface Sensor {
    SensorId: number;
    SensorName: string;
    SensorCode: string;
    SensorType: string;
    Unit: string | null;

    ControllerId: number;
    ControllerCode: string;
    IsOnline: boolean;

    RoomId: number;
    RoomName: string;
    RoomCode: RoomCode;

    SensorValue: number | null;
    RecordedAt: string | null;
}

export interface RoomDetail {
    RoomId: number;
    RoomName: string;
    RoomCode: RoomCode;
    Icon: string | null;
    Description: string | null;

    controllers: Controller[];
    devices: Device[];
    sensors: Sensor[];
}

export interface DashboardSummary {
    TotalRooms: number;
    TotalControllers: number;
    OnlineControllers: number;
    OfflineControllers: number;
    TotalDevices: number;
    ActiveDevices: number;
    TotalSensors: number;
    ActiveAlerts: number;
    UnreadAlerts: number;
}

export interface Dashboard {
    summary: DashboardSummary;
    rooms: Room[];
}

export interface ControlResponse {
    DeviceId: number;
    DeviceName: string;
    DeviceCode: string;
    RoomCode: RoomCode;

    PreviousState: boolean | null;
    RequestedState: boolean;

    Status: 'SENT';
    Confirmed: boolean;
    Timestamp: string;
}

export interface ModeResponse {
    ControllerId: number;
    ControllerCode: string;

    PreviousMode: DeviceMode;
    RequestedMode: DeviceMode;

    Status: 'SENT';
    Confirmed: boolean;
    Timestamp: string;
}

export interface Alert {
    AlertId: number | string;
    ControllerId: number;
    ControllerCode: string;

    RoomId: number;
    RoomName: string;
    RoomCode: RoomCode;

    AlertType: string;
    AlertTitle?: string;
    Message: string;
    Severity: AlertSeverity;

    IsActive: boolean;
    IsRead: boolean;

    CreatedAt: string;
    ResolvedAt: string | null;
}

export interface AlertSummary {
    TotalAlerts: number | string;
    ActiveAlerts: number | string;
    UnreadAlerts: number | string;
    DangerAlerts: number | string;
    WarningAlerts: number | string;
}

export interface RoomAlertSummary {
    RoomId: number;
    RoomName: string;
    RoomCode: RoomCode;

    TotalAlerts: number | string;
    ActiveAlerts: number | string;
    UnreadAlerts: number | string;
}

export interface AlertSummaryResponse {
    summary: AlertSummary;
    byRoom: RoomAlertSummary[];
}

export interface SensorReading {
    ReadingId: number | string;
    SensorId: number;
    SensorValue: number;
    RecordedAt: string;
}

export interface SensorInfo {
    SensorId: number;
    SensorName: string;
    SensorCode: string;
    SensorType: string;
    Unit: string | null;
    RoomName: string;
    RoomCode: RoomCode;
}

export interface SensorStatisticsSummary {
    TotalReadings: number | string;
    AverageValue: number | null;
    MinValue: number | null;
    MaxValue: number | null;
}

export interface ChartPoint
    extends SensorStatisticsSummary {
    BucketTime: string;
}

export interface SensorStatistics {
    success: boolean;
    sensor: SensorInfo;
    range: TimeRange;
    from: string;
    to: string;
    bucketMinutes: number;

    summary: SensorStatisticsSummary;
    chart: ChartPoint[];
}

export interface DeviceLog {
    LogId: number | string;
    DeviceId: number;
    DeviceName: string;
    DeviceCode: string;

    RoomName: string;
    RoomCode: RoomCode;

    OldState: boolean | null;
    NewState: boolean;

    Source: string;
    UserId: number | null;
    FullName: string | null;
    CreatedAt: string;
}

export type AccessEventType =
    | 'DOOR_LOCKED'
    | 'DOOR_UNLOCKED'
    | 'ACCESS_DENIED'
    | 'ARMED'
    | 'DISARMED';

export interface AccessLog {
    LogId: number | string;
    ControllerId: number;
    ControllerCode: string;
    RoomName: string;

    EventType: AccessEventType;
    Source: string;
    IsLocked: boolean;
    FailedAttempts: number;

    UserId: number | null;
    FullName: string | null;
    CreatedAt: string;
}

export interface StatisticsOverview {
    TotalRooms: number;
    TotalControllers: number;
    OnlineControllers: number;
    TotalDevices: number;
    ActiveAppliances: number;
    TotalSensors: number;
    ActiveAlerts: number;
    UnreadAlerts: number;
    DeviceActions24h: number | string;
    AccessEvents24h: number | string;
}
