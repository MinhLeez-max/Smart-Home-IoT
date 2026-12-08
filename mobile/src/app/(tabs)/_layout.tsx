import { Tabs } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Bell, ChartColumn, House, LayoutGrid, User } from 'lucide-react-native';
import RealtimeAlert from '@/components/realtime/RealtimeAlert';
import { COLORS } from '@/constants/theme';
import { usePreferencesStore } from '@/stores/preferences.store';
import { useRealtimeStore } from '@/stores/realtime.store';

export const unstable_settings = { anchor: 'dashboard' };

const TABS = [
    { name: 'dashboard', title: 'Trang chủ', icon: House },
    { name: 'rooms', title: 'Phòng', icon: LayoutGrid },
    { name: 'statistics', title: 'Thống kê', icon: ChartColumn },
    { name: 'alerts', title: 'Cảnh báo', icon: Bell },
    { name: 'profile', title: 'Cá nhân', icon: User },
] as const;

export default function TabsLayout() {
    const { bottom } = useSafeAreaInsets();
    const showRealtimeAlerts = usePreferencesStore(state => state.showRealtimeAlerts);
    const latestAlert = useRealtimeStore(state => state.latestAlert);

    return (
        <View style={styles.screen}>
            {showRealtimeAlerts && latestAlert && <SafeAreaView edges={['top']} style={styles.alert}>
                <RealtimeAlert />
            </SafeAreaView>}
            <Tabs backBehavior="initialRoute" screenOptions={{
                headerShown: false,
                tabBarActiveTintColor: COLORS.primaryDark,
                tabBarInactiveTintColor: COLORS.textSecondary,
                tabBarHideOnKeyboard: true,
                tabBarStyle: { backgroundColor: COLORS.surface, borderTopColor: COLORS.border, borderTopWidth: 1, height: 61 + bottom, paddingTop: 6, paddingBottom: Math.max(bottom, 7) },
                tabBarLabelStyle: { fontSize: 10, fontWeight: '700' },
            }}>
                {TABS.map(({ name, title, icon: Icon }) => <Tabs.Screen key={name} name={name} options={{
                    title,
                    tabBarIcon: ({ color, focused, size }) => (
                        <View style={[styles.tabIcon, focused && styles.tabIconSelected]}>
                            <Icon size={Math.min(size, 21)} color={color} strokeWidth={focused ? 2.25 : 1.85} />
                        </View>
                    ),
                }} />)}
            </Tabs>
        </View>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: COLORS.background },
    alert: { backgroundColor: COLORS.background },
    tabIcon: { width: 40, height: 25, alignItems: 'center', justifyContent: 'center', borderRadius: 10 },
    tabIconSelected: { backgroundColor: COLORS.primaryLight },
});
