
import { Tabs } from 'expo-router';
import { View } from 'react-native';

import { SafeAreaView } from
    'react-native-safe-area-context';

import RealtimeAlert from
    '@/components/realtime/RealtimeAlert';

import { useRealtimeStore } from
    '@/stores/realtime.store';

import {
    House,
    LayoutGrid,
    ChartColumn,
    Bell,
    User,
} from 'lucide-react-native';

import { COLORS } from '@/constants/theme';
export const unstable_settings = {
    anchor: 'dashboard',
};

export default function TabsLayout() {
    const latestAlert = useRealtimeStore(
        state => state.latestAlert
    );
    return (
    <View style={{ flex: 1 }}>

        {latestAlert && (
            <SafeAreaView
                edges={['top']}
                style={{
                    backgroundColor: '#FEE2E2',
                }}
            >
                <RealtimeAlert />
            </SafeAreaView>
        )}

        <Tabs
            backBehavior="initialRoute"
            screenOptions={{
                headerShown: false,

                tabBarActiveTintColor:
                    COLORS.primary,

                tabBarInactiveTintColor:
                    COLORS.textSecondary,

                tabBarHideOnKeyboard: true,

                tabBarStyle: {
                    backgroundColor: COLORS.surface,
                    borderTopColor: COLORS.border,
                    borderTopWidth: 1,
                    paddingTop: 7,
                },

                tabBarLabelStyle: {
                    fontSize: 10,
                    fontWeight: '600',
                },
            }}
        >

            <Tabs.Screen
                name="dashboard"
                options={{
                    title: 'Trang chủ',
                    tabBarIcon: ({ color, size }) => (
                        <House
                            color={color}
                            size={size}
                        />
                    ),
                }}
            />

            <Tabs.Screen
                name="rooms"
                options={{
                    title: 'Phòng',
                    tabBarIcon: ({ color, size }) => (
                        <LayoutGrid
                            color={color}
                            size={size}
                        />
                    ),
                }}
            />

            <Tabs.Screen
                name="statistics"
                options={{
                    title: 'Thống kê',
                    tabBarIcon: ({ color, size }) => (
                        <ChartColumn
                            color={color}
                            size={size}
                        />
                    ),
                }}
            />

            <Tabs.Screen
                name="alerts"
                options={{
                    title: 'Cảnh báo',
                    tabBarIcon: ({ color, size }) => (
                        <Bell
                            color={color}
                            size={size}
                        />
                    ),
                }}
            />

            <Tabs.Screen
                name="profile"
                options={{
                    title: 'Cá nhân',
                    tabBarIcon: ({ color, size }) => (
                        <User
                            color={color}
                            size={size}
                        />
                    ),
                }}
            />

        </Tabs>
    </View>
    );
}
