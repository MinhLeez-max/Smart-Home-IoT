import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import { Platform } from 'react-native';
import api from './api';
import { ApiResponse } from '@/types/api.types';
import { RoomCode } from '@/types/smarthome.types';

export interface SensorNotificationPreference {
    SensorId: number;
    SensorName: string;
    SensorCode: string;
    RoomId: number;
    RoomCode: RoomCode;
    RoomName: string;
    Enabled: boolean;
}

export interface DeviceNotificationPreference {
    DeviceId: number;
    DeviceName: string;
    RoomId: number;
    RoomName: string;
    Enabled: boolean;
}

const DEVICE_KEY = 'smart-home-push-registration';
const CHANNEL_ID = 'sensor-alerts';

export const supportsRemoteNotifications = (Platform.OS === 'android' || Platform.OS === 'ios')
    && Constants.executionEnvironment !== ExecutionEnvironment.StoreClient;

interface Registration {
    userId: number;
    token: string;
}

async function getRegistration(): Promise<Registration | null> {
    const raw = await AsyncStorage.getItem(DEVICE_KEY);
    return raw ? JSON.parse(raw) as Registration : null;
}

export async function initializeNotificationHandler() {
    if (!supportsRemoteNotifications) return;
    const notifications = await import('expo-notifications');
    notifications.setNotificationHandler({
        handleNotification: async () => ({
            shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false,
        }),
    });
}

export const notificationService = {
    async getSensors() {
        const { data } = await api.get<ApiResponse<SensorNotificationPreference[]>>('/notifications/sensors');
        return data.data;
    },

    async setSensor(sensorId: number, enabled: boolean) {
        await api.put(`/notifications/sensors/${sensorId}`, { enabled });
    },

    async getDevices() {
        const { data } = await api.get<ApiResponse<DeviceNotificationPreference[]>>('/notifications/devices');
        return data.data;
    },

    async setDevice(deviceId: number, enabled: boolean) {
        await api.put(`/notifications/devices/${deviceId}`, { enabled });
    },

    async isEnabled(userId: number) {
        if (!supportsRemoteNotifications) return false;
        const registration = await getRegistration();
        if (registration?.userId !== userId) return false;
        const notifications = await import('expo-notifications');
        return (await notifications.getPermissionsAsync()).granted;
    },

    async registerDevice(userId: number, isCurrentUser: () => boolean) {
        if (!supportsRemoteNotifications) {
            throw new Error('Hãy dùng bản development build trên điện thoại để nhận push.');
        }
        const projectId = Constants.easConfig?.projectId ?? Constants.expoConfig?.extra?.eas?.projectId;
        if (typeof projectId !== 'string' || !projectId) {
            throw new Error('Ứng dụng chưa được liên kết với dự án EAS để nhận push.');
        }

        const notifications = await import('expo-notifications');
        if (Platform.OS === 'android') {
            await notifications.setNotificationChannelAsync(CHANNEL_ID, {
                name: 'Cảnh báo cảm biến',
                importance: notifications.AndroidImportance.HIGH,
                sound: 'default',
            });
        }

        let permission = await notifications.getPermissionsAsync();
        if (!permission.granted) permission = await notifications.requestPermissionsAsync();
        if (!permission.granted) {
            throw new Error('Hãy cho phép thông báo trong Cài đặt của điện thoại.');
        }

        const { data: token } = await notifications.getExpoPushTokenAsync({ projectId });
        if (!isCurrentUser()) return;

        const previous = await getRegistration();
        if (!isCurrentUser()) return;

        if (previous?.userId === userId && previous.token !== token) {
            await api.delete('/notifications/device', { data: { token: previous.token } });
        }
        if (!isCurrentUser()) return;

        await api.put('/notifications/device', { token });
        try {
            await AsyncStorage.setItem(DEVICE_KEY, JSON.stringify({ userId, token }));
        } catch (error) {
            await api.delete('/notifications/device', { data: { token } });
            throw error;
        }
    },

    async unregisterDevice(userId: number) {
        const registration = await getRegistration();
        if (registration?.userId !== userId) return;

        await api.delete('/notifications/device', { data: { token: registration.token } });
        await AsyncStorage.removeItem(DEVICE_KEY);
    },
};
