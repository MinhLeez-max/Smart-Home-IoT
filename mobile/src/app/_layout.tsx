
import { useEffect } from 'react';

import {
    View,
    Text,
    ActivityIndicator,
    StyleSheet,
} from 'react-native';

import { Stack } from 'expo-router';

import { SafeAreaView } from
    'react-native-safe-area-context';

import RealtimeAlert from
    '@/components/realtime/RealtimeAlert';

import { useRealtimeStore } from
    '@/stores/realtime.store';

import { StatusBar } from 'expo-status-bar';

import { House } from 'lucide-react-native';

import { COLORS } from '@/constants/theme';

import { useAuthStore } from '@/stores/auth.store';

export default function RootLayout() {

    const initialize = useAuthStore(
        state => state.initialize
    );

    const isInitialized = useAuthStore(
        state => state.isInitialized
    );

    const isAuthenticated = useAuthStore(
        state => state.isAuthenticated
    );

    useEffect(() => {
        void initialize();
    }, [initialize]);

    if (!isInitialized) {

        return (
            <View style={styles.loading}>

                <View style={styles.logo}>
                    <House
                        size={48}
                        color={COLORS.white}
                    />
                </View>

                <Text style={styles.title}>
                    Smart Home
                </Text>

                <ActivityIndicator
                    size="large"
                    color={COLORS.primary}
                />

                <Text style={styles.description}>
                    Đang khởi động hệ thống...
                </Text>

            </View>
        );
    }

    return (
        <>
            <StatusBar style="dark" />

            <Stack
                screenOptions={{
                    headerShown: false,
                    contentStyle: {
                        backgroundColor: COLORS.background,
                    },
                }}
            >
                <Stack.Screen name="index" />

                <Stack.Protected
                    guard={!isAuthenticated}
                >
                    <Stack.Screen name="(auth)" />
                </Stack.Protected>

                <Stack.Protected
                    guard={isAuthenticated}
                >
                    <Stack.Screen name="(tabs)" />
                </Stack.Protected>

            </Stack>
        </>
    );
}

const styles = StyleSheet.create({
    loading: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: COLORS.background,
        gap: 20,
    },

    logo: {
        width: 96,
        height: 96,
        borderRadius: 28,
        backgroundColor: COLORS.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },

    title: {
        fontSize: 30,
        fontWeight: '800',
        color: COLORS.text,
    },

    description: {
        color: COLORS.textSecondary,
        fontSize: 14,
    },
});
