import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { SensorNotificationPreference } from '@/services/notifications.service';

interface Preferences {
    showRealtimeAlerts: boolean;
    setShowRealtimeAlerts: (enabled: boolean) => void;
}

export const usePreferencesStore = create<Preferences>()(persist(
    set => ({
        showRealtimeAlerts: true,
        setShowRealtimeAlerts: showRealtimeAlerts => set({ showRealtimeAlerts }),
    }),
    {
        name: 'smart-home-preferences',
        storage: createJSONStorage(() => AsyncStorage),
        partialize: state => ({ showRealtimeAlerts: state.showRealtimeAlerts }),
    },
));

export const useSensorNotificationStore = create<{
    sensorFlags: Record<string, boolean>;
    setSensorFlags: (sensors: SensorNotificationPreference[]) => void;
}>()(set => ({
    sensorFlags: {},
    setSensorFlags: sensors => set({
            sensorFlags: Object.fromEntries(sensors.map(sensor => [
                `${sensor.RoomCode}/${sensor.SensorCode}`, sensor.Enabled,
            ])),
    }),
}));
