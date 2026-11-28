
import {
    useState,
    useCallback,
    useRef,
} from 'react';

import { useFocusEffect } from 'expo-router';

import { roomService } from '@/services/room.service';
import { controlService } from '@/services/control.service';

import type {
    RoomDetail,
    Device,
} from '@/types/smarthome.types';

import { getErrorMessage } from '@/utils/error';
import { useRealtimeRoom } from '@/hooks/useRealtimeRoom';

type Mode = 'AUTO' | 'MANUAL';

const sleep = (ms: number) =>
    new Promise<void>(resolve => setTimeout(resolve, ms));

export function useRoomControl(roomId: number) {

    const [room, setRoom] =
        useState<RoomDetail | null>(null);
    
    const {
        room: realtimeRoom,
        live,
        telemetry,
        state: liveState,
        alert: liveAlert,
        event: liveEvent,
        realtimeAvailable,
    } = useRealtimeRoom(room);

    const [loading, setLoading] = useState(true);

    const [refreshing, setRefreshing] = useState(false);

    const [error, setError] =
        useState<string | null>(null);

    const [pendingDevice, setPendingDevice] =
        useState<number | null>(null);

    const [pendingMode, setPendingMode] =
        useState(false);

    const active = useRef(false);
    const generation = useRef(0);
    const busy = useRef(false);
    const reading = useRef(false);

    const fetchRoom = useCallback(async () => {

        if (
            !Number.isInteger(roomId)
            || roomId <= 0
        ) {
            throw new Error('ID phòng không hợp lệ');
        }

        return roomService.getRoomDetail(roomId);

    }, [roomId]);

    const loadRoom = useCallback(async (
        manual = false
    ) => {

        if (
            !active.current
            || busy.current
            || reading.current
        ) return;

        const session = generation.current;

        reading.current = true;

        if (manual) setRefreshing(true);

        try {

            const result = await fetchRoom();

            if (
                active.current
                && session === generation.current
                && !busy.current
            ) {
                setRoom(result);
                setError(null);
            }

        } catch (err) {

            if (
                active.current
                && session === generation.current
            ) {
                setError(getErrorMessage(err));
            }

        } finally {

            if (session === generation.current) {

                reading.current = false;

                if (active.current) {
                    setLoading(false);
                    setRefreshing(false);
                }
            }
        }

    }, [fetchRoom]);

    useFocusEffect(
        useCallback(() => {

            active.current = true;
            generation.current++;

            setPendingDevice(null);
            setPendingMode(false);
            setRefreshing(false);

            void loadRoom();

            const timer = setInterval(() => {
                void loadRoom();
            }, 3000);

            return () => {

                active.current = false;
                generation.current++;

                reading.current = false;
                busy.current = false;

                clearInterval(timer);
            };

        }, [loadRoom])
    );

    const waitForState = useCallback(async (
        session: number,
        check: (data: RoomDetail) => boolean
    ) => {

        for (let attempt = 0; attempt < 6; attempt++) {

            await sleep(1000);

            if (
                !active.current
                || session !== generation.current
            ) return;

            const result = await fetchRoom();

            if (
                !active.current
                || session !== generation.current
            ) return;

            setRoom(result);

            if (check(result)) return;
        }

        throw new Error(
            'Chưa nhận được trạng thái mong muốn từ ESP32. '
            + 'Vui lòng kiểm tra thiết bị.'
        );

    }, [fetchRoom]);

    const controlDevice = useCallback(async (
        device: Device,
        value: boolean
    ) => {

        if (
            !active.current
            || busy.current
            || reading.current
            || !device.IsOnline
            || !device.IsControllable
        ) return;

        const session = generation.current;

        busy.current = true;

        setPendingDevice(device.DeviceId);
        setError(null);

        try {

            await controlService.controlDevice(
                device.DeviceId,
                value
            );

            await waitForState(session, data => {

                const updated = data.devices.find(
                    item =>
                        item.DeviceId === device.DeviceId
                );

                return updated?.IsOnline === true
                    && updated.StateValue === value;
            });

        } catch (err) {

            if (
                active.current
                && session === generation.current
            ) {
                setError(getErrorMessage(err));
            }

        } finally {

            if (session === generation.current) {

                busy.current = false;

                if (active.current) {
                    setPendingDevice(null);
                }
            }
        }

    }, [waitForState]);

    const changeMode = useCallback(async (
        controllerId: number,
        mode: Mode
    ) => {

        if (
            !active.current
            || busy.current
            || reading.current
        ) return;

        const controller = room?.controllers.find(
            item => item.ControllerId === controllerId
        );

        if (!controller?.IsOnline) return;

        const session = generation.current;

        busy.current = true;

        setPendingMode(true);
        setError(null);

        try {

            await controlService.changeMode(
                controllerId,
                mode
            );

            await waitForState(session, data => {

                const updated = data.controllers.find(
                    item =>
                        item.ControllerId === controllerId
                );

                return updated?.IsOnline === true
                    && updated.Mode === mode;
            });

        } catch (err) {

            if (
                active.current
                && session === generation.current
            ) {
                setError(getErrorMessage(err));
            }

        } finally {

            if (session === generation.current) {

                busy.current = false;

                if (active.current) {
                    setPendingMode(false);
                }
            }
        }

    }, [room, waitForState]);

    
return {
    room: realtimeRoom,

    loading,
    refreshing,
    error,

    pendingDevice,
    pendingMode,

    busy: pendingDevice !== null || pendingMode,

    refresh: () => loadRoom(true),

    controlDevice,
    changeMode,
    live,
    telemetry,
    liveState,
    liveAlert,
    liveEvent,
    realtimeAvailable,
};
}
