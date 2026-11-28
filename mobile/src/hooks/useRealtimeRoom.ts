
import { useMemo } from 'react';

import { useRealtimeStore } from '@/stores/realtime.store';

import {
    RoomDetail,
    RoomCode,
} from '@/types/smarthome.types';

export function useRealtimeRoom(
    initialRoom: RoomDetail | null
) {

    const roomCode = initialRoom?.RoomCode;

    const live = useRealtimeStore(state =>
        roomCode
            ? state.rooms[roomCode as RoomCode]
            : undefined
    );

    const connection = useRealtimeStore(
        state => state.connection
    );

    const mqttConnected = useRealtimeStore(
        state => state.mqttConnected
    );

    const realtimeAvailable =
        connection === 'connected' &&
        mqttConnected !== false;

    const online =
        realtimeAvailable &&
        live?.status === 'online';

    const room = useMemo(() => {

        if (!initialRoom) {
            return null;
        }

        if (!realtimeAvailable) {
            // Quay về dữ liệu REST API.
            return initialRoom;
        }

        const telemetry =
            online ? live?.telemetry : null;

        const deviceState =
            online ? live?.state : null;

        const telemetryFresh =
            live !== undefined &&
            Date.now() - live.telemetryAt <= 15000;

        const stateFresh =
            live !== undefined &&
            Date.now() - live.stateAt <= 15000;

        const controllers =
            initialRoom.controllers.map(controller => {

                const mode =
                    stateFresh &&
                    deviceState?.mode !== undefined
                        ? deviceState.mode
                        : telemetryFresh
                        ? telemetry?.mode
                        : undefined;

                return {
                    ...controller,

                    IsOnline: online,

                    Mode:
                        mode === 'AUTO' ||
                        mode === 'MANUAL'
                            ? mode
                            : controller.Mode,
                };
            });

        const sensors =
            initialRoom.sensors.map(sensor => {

                const value = telemetryFresh
                    ? telemetry?.[sensor.SensorCode]
                    : undefined;

                const sensorValue =
                    typeof value === 'boolean'
                        ? Number(value)
                        : typeof value === 'number' &&
                          Number.isFinite(value)
                        ? value
                        : sensor.SensorValue;

                return {
                    ...sensor,

                    IsOnline: online,

                    SensorValue: sensorValue,

                    RecordedAt:
                        value !== undefined &&
                        live &&
                        telemetryFresh
                            ? new Date(
                                live.telemetryAt
                            ).toISOString()
                            : sensor.RecordedAt,
                };
            });

        const devices =
            initialRoom.devices.map(device => {

                // Database: lock
                // MQTT: locked

                const key =
                    device.DeviceCode === 'lock'
                        ? 'locked'
                        : device.DeviceCode;

                const value =
                    stateFresh &&
                    typeof deviceState?.[key] === 'boolean'
                        ? deviceState[key]
                        : telemetryFresh
                        ? telemetry?.[key]
                        : undefined;

                return {
                    ...device,

                    IsOnline: online,

                    StateValue:
                        typeof value === 'boolean'
                            ? value
                            : null,
                };
            });

        return {
            ...initialRoom,
            controllers,
            sensors,
            devices,
        };

    }, [
        initialRoom,
        live,
        online,
        realtimeAvailable,
    ]);

    return {
        room,
        live,
        online,
        realtimeAvailable,

        telemetry: online
            ? live?.telemetry ?? null
            : null,

        state: online
            ? live?.state ?? null
            : null,

        alert: online
            ? live?.alert ?? null
            : null,

        event: online
            ? live?.event ?? null
            : null,
    };
}
