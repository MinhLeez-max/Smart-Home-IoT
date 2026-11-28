
import { create } from 'zustand';

import { RoomCode } from '@/types/smarthome.types';

import {
    ConnectionStatus,
    RealtimeRoom,
    RealtimeAlert,
    MqttMessage,
    MqttStatusMessage,
} from '@/types/realtime.types';

type MessageKind =
    | 'telemetry'
    | 'state'
    | 'alert'
    | 'event';

const CONTROLLERS: Record<RoomCode, string> = {
    livingroom: 'esp32-01',
    bedroom: 'esp32-02',
    kitchen: 'esp32-03',
    security: 'esp32-04',
    garden: 'esp32-05',
};

interface RealtimeStore {
    connection: ConnectionStatus;
    mqttConnected: boolean | null;

    rooms: Partial<Record<RoomCode, RealtimeRoom>>;

    latestAlert: RealtimeAlert | null;
    receivedMessages: number;
    lastMessageAt: number | null;

    setConnection: (
        status: ConnectionStatus
    ) => void;

    setMqttConnected: (
        connected: boolean
    ) => void;

    updateMessage: (
        kind: MessageKind,
        message: MqttMessage
    ) => void;

    updateStatus: (
        message: MqttStatusMessage
    ) => void;

    expireRooms: () => void;
    clearLatestAlert: () => void;
    reset: () => void;
}

const createRoom = (
    room: RoomCode,
    deviceId: string
): RealtimeRoom => ({
    room,
    deviceId,
    status: 'unknown',

    telemetry: null,
    state: null,
    alert: null,
    event: null,

    telemetryAt: 0,
    stateAt: 0,
    lastSeen: 0,
});

export const useRealtimeStore =
    create<RealtimeStore>((set) => ({

        connection: 'disconnected',
        mqttConnected: null,
        rooms: {},
        latestAlert: null,
        receivedMessages: 0,
        lastMessageAt: null,

        setConnection: connection => set(state => ({
            connection,
            mqttConnected: connection === 'connected'
                ? state.mqttConnected
                : null,
            rooms: connection === 'connected'
                ? state.rooms
                : {},
        })),

        setMqttConnected: connected => set(state => ({
            mqttConnected: connected,
            rooms: connected ? state.rooms : {},
        })),

        updateMessage: (kind, message) => {

            if (
                !message ||
                CONTROLLERS[message.room] !== message.deviceId ||
                !message.data ||
                typeof message.data !== 'object'
            ) {
                return;
            }

            const now = Date.now();

            set(state => {

                const current =
                    state.rooms[message.room] ??
                    createRoom(
                        message.room,
                        message.deviceId
                    );

                // Không dùng bản tin retained cũ
                // để xác nhận trạng thái realtime.
                if (message.retained) {
                    return state;
                }

                const updated: RealtimeRoom = {
                    ...current,
                    [kind]: message.data,
                    status: 'online',
                    lastSeen: now,
                };

                if (kind === 'telemetry') {
                    updated.telemetryAt = now;
                }

                if (kind === 'state') {
                    updated.stateAt = now;
                }

                const newAlert =
                    kind === 'alert' &&
                    message.data.active === true &&
                    (
                        current.alert?.active !== true ||
                        current.alert?.type !== message.data.type
                    );

                return {
                    rooms: {
                        ...state.rooms,
                        [message.room]: updated,
                    },

                    receivedMessages:
                        state.receivedMessages + 1,

                    lastMessageAt: now,

                    latestAlert: newAlert
                        ? {
                            room: message.room,
                            deviceId: message.deviceId,
                            type: String(
                                message.data.type ?? 'UNKNOWN'
                            ),
                            message: String(
                                message.data.message ??
                                'Cảnh báo từ ESP32'
                            ),
                            timestamp: message.timestamp,
                        }
                        : state.latestAlert,
                };
            });
        },

        updateStatus: message => {

            if (
                !message ||
                CONTROLLERS[message.room] !== message.deviceId
            ) {
                return;
            }

            if (
                message.retained &&
                message.status === 'online'
            ) {
                return;
            }

            set(state => {

                const current =
                    state.rooms[message.room] ??
                    createRoom(
                        message.room,
                        message.deviceId
                    );

                const updated: RealtimeRoom =
                    message.status === 'online'
                        ? {
                            ...current,
                            status: 'online',
                            lastSeen: Date.now(),
                        }
                        : {
                            ...createRoom(
                                message.room,
                                message.deviceId
                            ),
                            status: message.status,
                        };

                return {
                    rooms: {
                        ...state.rooms,
                        [message.room]: updated,
                    },
                };
            });
        },

        expireRooms: () => set(state => {

            const rooms = { ...state.rooms };
            let changed = false;

            for (const key of Object.keys(rooms)) {

                const code = key as RoomCode;
                const room = rooms[code];

                if (
                    room?.status === 'online' &&
                    Date.now() - room.lastSeen > 15000
                ) {
                    rooms[code] = {
                        ...createRoom(
                            code,
                            room.deviceId
                        ),
                        status: 'unknown',
                    };

                    changed = true;
                }
            }

            return changed ? { rooms } : state;
        }),

        clearLatestAlert: () => set({
            latestAlert: null,
        }),

        reset: () => set({
            connection: 'disconnected',
            mqttConnected: null,
            rooms: {},
            latestAlert: null,
            receivedMessages: 0,
            lastMessageAt: null,
        }),
    }));
