
import {
    useEffect,
    PropsWithChildren,
} from 'react';

import { AppState } from 'react-native';

import { useAuthStore } from '@/stores/auth.store';

import { useRealtimeStore } from '@/stores/realtime.store';

import { socketService } from '@/services/socket.service';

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

        if (!isAuthenticated || !token) {

            socketService.disconnect();
            return;
        }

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

            clearInterval(timer);
            subscription.remove();
            socketService.disconnect();
        };

    }, [isAuthenticated, token]);

    return <>{children}</>;
}
