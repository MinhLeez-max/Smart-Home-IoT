
import {
    useEffect,
    PropsWithChildren,
} from 'react';

import { AppState } from 'react-native';

import { useAuthStore } from '@/stores/auth.store';

import { useRealtimeStore } from '@/stores/realtime.store';

import { socketService } from '@/services/socket.service';
import { initializeNotificationHandler, notificationService } from '@/services/notifications.service';
import { useSensorNotificationStore } from '@/stores/preferences.store';

export default function RealtimeProvider({
    children,
}: PropsWithChildren) {

    const token = useAuthStore(
        state => state.token
    );

    const isAuthenticated = useAuthStore(
        state => state.isAuthenticated
    );

    useEffect(() => {
        void initializeNotificationHandler().catch(() => console.warn('Cannot initialize push notifications'));
    }, []);

    useEffect(() => {

        if (!isAuthenticated || !token) {

            socketService.disconnect();
            return;
        }

        let active = true;
        useSensorNotificationStore.getState().setSensorFlags([]);
        void notificationService.getSensors().then(sensors => {
            if (active) useSensorNotificationStore.getState().setSensorFlags(sensors);
        }).catch(() => console.warn('Cannot load sensor notification preferences'));
        socketService.connect(token);

        const timer = setInterval(() => {

            useRealtimeStore
                .getState()
                .expireRooms();

        }, 1000);

        const subscription =
            AppState.addEventListener(
                'change',
                state => {

                    if (state === 'active') {

                        useRealtimeStore
                            .getState()
                            .expireRooms();

                        if (!socketService.isConnected()) {
                            socketService.connect(token);
                        }
                    }
                }
            );

        return () => {

            active = false;
            clearInterval(timer);
            subscription.remove();
            socketService.disconnect();
        };

    }, [isAuthenticated, token]);

    return <>{children}</>;
}
