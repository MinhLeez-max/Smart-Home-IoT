import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Activity, Bell, BellRing, ChevronRight, Cpu, Power, RefreshCw } from 'lucide-react-native';
import { COLORS, SCREEN_CONTENT } from '@/constants/theme';
import { useAuthStore } from '@/stores/auth.store';
import { useDashboard } from '@/hooks/useDashboard';
import ConnectionBadge from '@/components/realtime/ConnectionBadge';
import StatCard from '@/components/dashboard/StatCard';
import RoomCard from '@/components/dashboard/RoomCard';
import HomeBanner from '@/components/dashboard/HomeBanner';
import EmptyState from '@/components/ui/EmptyState';
import ErrorMessage from '@/components/ui/ErrorMessage';
import PageHeader from '@/components/ui/PageHeader';

export default function DashboardScreen() {
    const user = useAuthStore(state => state.user);
    const { data, loading, refreshing, error, lastUpdated, refresh } = useDashboard();
    const summary = data?.summary;
    const rooms = data?.rooms ?? [];
    const unread = summary?.UnreadAlerts ?? 0;

    return (
        <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
            <ScrollView contentContainerStyle={SCREEN_CONTENT}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={COLORS.primary} />}>
                <PageHeader title="Smart Home" subtitle={user?.FullName ? `Xin chào, ${user.FullName}` : undefined}
                    action={<Pressable accessibilityRole="button" accessibilityLabel={unread ? `Cảnh báo, ${unread} chưa đọc` : 'Cảnh báo'}
                        style={styles.bell} onPress={() => router.push('/(tabs)/alerts')}>
                        <Bell size={22} color={COLORS.text} />
                        {unread > 0 && <View style={styles.badge}><Text style={styles.badgeText}>{unread > 99 ? '99+' : unread}</Text></View>}
                    </Pressable>} />

                <ErrorMessage message={error} />
                {loading && !data && <ActivityIndicator style={styles.loading} color={COLORS.primary} />}
                {!loading && !data && <Pressable accessibilityRole="button" style={styles.refresh} onPress={refresh}>
                    <RefreshCw size={16} color={COLORS.primaryDark} />
                    <Text style={styles.link}>Tải lại dữ liệu</Text>
                </Pressable>}
                {summary && <>
                    <HomeBanner online={summary.OnlineControllers} total={summary.TotalControllers} />
                    <View style={styles.section}>
                        <Text accessibilityRole="header" style={styles.sectionTitle}>Tổng quan</Text>
                        <ConnectionBadge />
                    </View>
                    <View style={styles.row}>
                        <StatCard title="Thiết bị" value={summary.TotalDevices} icon={Cpu}
                            color={COLORS.primaryDark} background={COLORS.primaryLight} />
                        <StatCard title="Cảm biến" value={summary.TotalSensors} icon={Activity}
                            color="#6550A4" background="#EFE9FA" />
                    </View>
                    <View style={styles.row}>
                        <StatCard title="Đang hoạt động" value={summary.ActiveDevices} icon={Power}
                            color="#236744" background="#E2EFE4" />
                        <StatCard title="Cảnh báo đang diễn ra" value={summary.ActiveAlerts} icon={BellRing}
                            color="#9E461E" background="#FCEBDD" />
                    </View>
                    <View style={styles.section}>
                        <Text accessibilityRole="header" style={styles.sectionTitle}>Các phòng</Text>
                        <Pressable accessibilityRole="button" style={styles.linkButton} onPress={() => router.push('/(tabs)/rooms')}>
                            <Text style={styles.link}>Xem tất cả</Text><ChevronRight size={16} color={COLORS.primaryDark} />
                        </Pressable>
                    </View>
                    {!rooms.length ? <EmptyState title="Chưa có phòng" /> : <View style={styles.rooms}>
                        {rooms.map(room => <RoomCard compact key={room.RoomId} room={room} onPress={() => router.push({
                            pathname: '/(tabs)/rooms/[id]', params: { id: String(room.RoomId) },
                        })} />)}
                    </View>}
                    {lastUpdated && <Pressable accessibilityRole="button" style={styles.refresh} onPress={refresh}>
                        <RefreshCw size={14} color={COLORS.textSecondary} />
                        <Text style={styles.secondary}>Cập nhật lúc {lastUpdated.toLocaleTimeString('vi-VN')}</Text>
                    </Pressable>}
                </>}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: COLORS.background },
    bell: { width: 45, height: 45, borderRadius: 15, borderWidth: 1, borderColor: COLORS.border,
        backgroundColor: COLORS.surface, justifyContent: 'center', alignItems: 'center' },
    badge: { position: 'absolute', top: -4, right: -4, minWidth: 20, paddingHorizontal: 4, height: 20,
        borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.danger },
    badgeText: { color: COLORS.white, fontSize: 10, fontWeight: '800' },
    section: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginTop: 2 },
    sectionTitle: { fontSize: 19, color: COLORS.text, fontWeight: '800', letterSpacing: -0.3 },
    row: { flexDirection: 'row', gap: 10 },
    rooms: { gap: 8 },
    linkButton: { flexDirection: 'row', alignItems: 'center', gap: 3, minHeight: 40 },
    link: { color: COLORS.primaryDark, fontSize: 13, fontWeight: '700' },
    refresh: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, minHeight: 42 },
    secondary: { color: COLORS.textSecondary, fontSize: 12 },
    loading: { paddingVertical: 35 },
});
