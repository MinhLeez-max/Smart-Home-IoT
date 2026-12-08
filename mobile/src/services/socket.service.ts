
import { io, Socket } from 'socket.io-client';

import { CONFIG } from '@/constants/config';

import {
    MqttEnvelope,
    MqttMessage,
    MqttStatusMessage,
} from '@/types/realtime.types';

import { useRealtimeStore } from '@/stores/realtime.store';

let socket: Socket | null = null;

export const socketService = {

    connect(token: string) {

        this.disconnect();

        const store = useRealtimeStore.getState();

        store.setConnection('connecting');

        const client = io(CONFIG.SOCKET_URL, {
            auth: {
                token,
            },

            autoConnect: false,
            reconnection: true,
            reconnectionAttempts: Infinity,
            reconnectionDelay: 1000,
            reconnectionDelayMax: 5000,
            timeout: 10000,
        });

        socket = client;

        client.on('connect', () => {

            console.log(
                '[SOCKET] Connected:',
                client.id
            );

            useRealtimeStore
                .getState()
                .setConnection('connected');
        });

        client.on('socket:ready', data => {
            if (typeof data?.mqttConnected === 'boolean') {
                useRealtimeStore.getState().setMqttConnected(data.mqttConnected);
            }
        });

        client.on('disconnect', reason => {

            console.log(
                '[SOCKET] Disconnected:',
                reason
            );

            useRealtimeStore
                .getState()
                .setConnection('disconnected');
        });

        client.on('connect_error', error => {

            console.log(
                '[SOCKET] Error:',
                error.message
            );

            useRealtimeStore
                .getState()
                .setConnection('error');
        });

        client.io.on('reconnect_attempt', () => {

            useRealtimeStore
                .getState()
                .setConnection('connecting');
        });

        client.on(
            'mqtt:telemetry',
            (message: MqttEnvelope<MqttMessage>) => {

                useRealtimeStore
                    .getState()
                    .updateMessage(
                        'telemetry',
                        message.data
                    );
            }
        );

        client.on(
            'mqtt:state',
            (message: MqttEnvelope<MqttMessage>) => {

                useRealtimeStore
                    .getState()
                    .updateMessage(
                        'state',
                        message.data
                    );
            }
        );

        client.on(
            'mqtt:alert',
            (message: MqttEnvelope<MqttMessage>) => {

                useRealtimeStore
                    .getState()
                    .updateMessage(
                        'alert',
                        message.data
                    );
            }
        );

        client.on(
            'mqtt:event',
            (message: MqttEnvelope<MqttMessage>) => {

                useRealtimeStore
                    .getState()
                    .updateMessage(
                        'event',
                        message.data
                    );
            }
        );

        client.on(
            'mqtt:status',
            (
                message:
                    MqttEnvelope<MqttStatusMessage>
            ) => {

                useRealtimeStore
                    .getState()
                    .updateStatus(message.data);
            }
        );

        client.on(
            'mqtt:connection',
            (message: { connected: boolean }) => {

                useRealtimeStore
                    .getState()
                    .setMqttConnected(
                        message.connected
                    );
            }
        );

        client.on('server:pong', data => {
            console.log('[SOCKET] Pong:', data);
        });

        client.connect();

        return client;
    },

    disconnect() {

        if (socket) {

            socket.removeAllListeners();
            socket.io.removeAllListeners();
            socket.disconnect();

            socket = null;
        }

        useRealtimeStore.getState().reset();
    },

    isConnected() {
        return socket?.connected === true;
    },

    ping() {

        if (socket?.connected) {
            socket.emit('server:ping');
        }
    },

    getSocket() {
        return socket;
    },
};
