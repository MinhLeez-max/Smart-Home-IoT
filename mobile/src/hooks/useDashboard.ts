
import {
    useState,
    useCallback,
    useRef,
} from 'react';

import { useFocusEffect } from 'expo-router';

import { roomService } from '@/services/room.service';

import type {
    Dashboard,
} from '@/types/smarthome.types';

import { getErrorMessage } from '@/utils/error';

export function useDashboard() {

    const [data, setData] =
        useState<Dashboard | null>(null);

    const [loading, setLoading] =
        useState(true);

    const [refreshing, setRefreshing] =
        useState(false);

    const [error, setError] =
        useState<string | null>(null);

    const [lastUpdated, setLastUpdated] =
        useState<Date | null>(null);

    const active = useRef(false);

    const requestId = useRef(0);

    const requesting = useRef(false);

    const loadDashboard = useCallback(
        async (manual = false) => {

            if (!active.current || requesting.current) {
                return;
            }

            requesting.current = true;

            const id = ++requestId.current;

            if (manual) {
                setRefreshing(true);
            }

            try {

                const result =
                    await roomService.getDashboard();

                if (
                    active.current
                    && id === requestId.current
                ) {
                    setData(result);
                    setLastUpdated(new Date());
                    setError(null);
                }

            } catch (error) {

                if (
                    active.current
                    && id === requestId.current
                ) {
                    setError(getErrorMessage(error));
                }

            } finally {

                if (id === requestId.current) {

                    requesting.current = false;

                    if (active.current) {
                        setLoading(false);
                        setRefreshing(false);
                    }
                }
            }
        },
        []
    );

    useFocusEffect(
        useCallback(() => {

            active.current = true;

            void loadDashboard();

            const timer = setInterval(() => {
                void loadDashboard();
            }, 10000);

            return () => {

                active.current = false;

                requestId.current++;

                requesting.current = false;

                clearInterval(timer);
            };

        }, [loadDashboard])
    );

    const refresh = useCallback(() => {
        void loadDashboard(true);
    }, [loadDashboard]);

    return {
        data,
        loading,
        refreshing,
        error,
        lastUpdated,
        refresh,
    };
}
