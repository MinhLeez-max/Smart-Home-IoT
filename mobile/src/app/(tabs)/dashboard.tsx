
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    ActivityIndicator,
    RefreshControl,
} from 'react-native';

import {
    SafeAreaView,
} from 'react-native-safe-area-context';

import { router } from 'expo-router';

import {
    Cpu,
    Activity,
    Power,
    Bell,
    BellRing,
    ChevronRight,
    RefreshCw,
} from 'lucide-react-native';

import { COLORS } from '@/constants/theme';

import { useAuthStore } from '@/stores/auth.store';
import { useDashboard } from '@/hooks/useDashboard';
import ConnectionBadge from '@/components/realtime/ConnectionBadge';
import StatCard from '@/components/dashboard/StatCard';
import RoomCard from '@/components/dashboard/RoomCard';
import HomeBanner from '@/components/dashboard/HomeBanner';
import ErrorMessage from '@/components/ui/ErrorMessage';

export default function DashboardScreen() {

    const user = useAuthStore(
        state => state.user
    );

    const {
        data,
        loading,
        refreshing,
        error,
        lastUpdated,
        refresh,
    } = useDashboard();

    const summary = data?.summary;

    const rooms = data?.rooms ?? [];

    return (
        <SafeAreaView
            style={styles.container}
            edges={['top', 'left', 'right']}
        >

            <ScrollView
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={refresh}
                        colors={[COLORS.primary]}
                        tintColor={COLORS.primary}
                    />
                }
            >
                <ConnectionBadge />

                {/* HEADER */}

                <View style={styles.header}>

                    <View style={styles.headerText}>

                        <Text style={styles.greeting}>
                            Xin chào,
                        </Text>

                        <Text
                            style={styles.userName}
                            numberOfLines={1}
                        >
                            {user?.FullName ?? 'Smart Home'}
                        </Text>

                        <Text style={styles.date}>
                            {new Date().toLocaleDateString(
                                'vi-VN',
                                {
                                    weekday: 'long',
                                    day: 'numeric',
                                    month: 'long',
                                }
                            )}
                        </Text>

                    </View>

                    <TouchableOpacity
                        style={styles.notificationButton}
                        onPress={() =>
                            router.push('/(tabs)/alerts')
                        }
                    >

                        <Bell
                            size={24}
                            color={COLORS.text}
                        />

                        {(summary?.UnreadAlerts ?? 0) > 0 && (

                            <View style={styles.badge}>

                                <Text style={styles.badgeText}>
                                    {(summary?.UnreadAlerts ?? 0) > 99
                                        ? '99+'
                                        : summary?.UnreadAlerts}
                                </Text>

                            </View>

                        )}

                    </TouchableOpacity>

                </View>

                <ErrorMessage message={error} />

                {loading && !data ? (

                    <View style={styles.loading}>

                        <ActivityIndicator
                            size="large"
                            color={COLORS.primary}
                        />

                        <Text style={styles.secondary}>
                            Đang tải dữ liệu hệ thống...
                        </Text>

                    </View>

                ) : (

                    <>

                        {summary && (
                            <HomeBanner
                                online={summary.OnlineControllers}
                                total={summary.TotalControllers}
                            />
                        )}

                        {/* STATISTICS */}

                        <Text style={styles.sectionTitle}>
                            Tổng quan hệ thống
                        </Text>

                        <View style={styles.row}>

                            <StatCard
                                title="Thiết bị"
                                value={summary?.TotalDevices ?? '--'}
                                icon={Cpu}
                                color="#2563EB"
                                background="#DBEAFE"
                            />

                            <StatCard
                                title="Cảm biến"
                                value={summary?.TotalSensors ?? '--'}
                                icon={Activity}
                                color="#9333EA"
                                background="#F3E8FF"
                            />

                        </View>

                        <View style={styles.row}>

                            <StatCard
                                title="Đang hoạt động"
                                value={summary?.ActiveDevices ?? '--'}
                                icon={Power}
                                color="#16A34A"
                                background="#DCFCE7"
                            />

                            <StatCard
                                title="Cảnh báo"
                                value={summary?.ActiveAlerts ?? '--'}
                                icon={BellRing}
                                color="#EA580C"
                                background="#FFEDD5"
                            />

                        </View>

                        {/* ROOMS */}

                        <View style={styles.sectionHeader}>

                            <Text style={styles.sectionTitle}>
                                Quản lý phòng
                            </Text>

                            <TouchableOpacity
                                style={styles.seeAll}
                                onPress={() =>
                                    router.push('/(tabs)/rooms')
                                }
                            >

                                <Text style={styles.link}>
                                    Xem tất cả
                                </Text>

                                <ChevronRight
                                    size={16}
                                    color={COLORS.primary}
                                />

                            </TouchableOpacity>

                        </View>

                        {rooms.map((room, index) => {

                            if (index % 2 !== 0) {
                                return null;
                            }

                            const nextRoom = rooms[index + 1];

                            return (
                                <View
                                    key={room.RoomId}
                                    style={styles.row}
                                >

                                    <RoomCard
                                        room={room}
                                        onPress={() =>
                                            router.push({
                                                pathname:
                                                    '/(tabs)/rooms/[id]',
                                                params: {
                                                    id: String(room.RoomId),
                                                },
                                            })
                                        }
                                    />

                                    {nextRoom ? (

                                        <RoomCard
                                            room={nextRoom}
                                            onPress={() =>
                                                router.push({
                                                    pathname:
                                                        '/(tabs)/rooms/[id]',
                                                    params: {
                                                        id: String(
                                                            nextRoom.RoomId
                                                        ),
                                                    },
                                                })
                                            }
                                        />

                                    ) : (

                                        <View style={{ flex: 1 }} />

                                    )}

                                </View>
                            );
                        })}

                        {!rooms.length && (
                            <Text style={styles.secondary}>
                                Chưa có dữ liệu phòng.
                            </Text>
                        )}

                        {/* LAST UPDATE */}

                        <TouchableOpacity
                            style={styles.updateRow}
                            onPress={refresh}
                        >

                            <RefreshCw
                                size={15}
                                color={COLORS.textSecondary}
                            />

                            <Text style={styles.secondary}>
                                {lastUpdated
                                    ? `Cập nhật: ${lastUpdated.toLocaleTimeString('vi-VN')}`
                                    : 'Nhấn để tải lại dữ liệu'}
                            </Text>

                        </TouchableOpacity>

                    </>
                )}

            </ScrollView>

        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },

    content: {
        padding: 20,
        paddingBottom: 30,
        gap: 16,
    },

    header: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 4,
    },

    headerText: {
        flex: 1,
        gap: 5,
    },

    greeting: {
        fontSize: 14,
        color: COLORS.textSecondary,
    },

    userName: {
        fontSize: 25,
        fontWeight: '800',
        color: COLORS.text,
    },

    date: {
        fontSize: 12,
        color: COLORS.textSecondary,
    },

    notificationButton: {
        width: 48,
        height: 48,
        borderRadius: 16,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        alignItems: 'center',
        justifyContent: 'center',
    },

    badge: {
        position: 'absolute',
        top: -4,
        right: -4,
        minWidth: 20,
        height: 20,
        paddingHorizontal: 4,
        borderRadius: 10,
        backgroundColor: COLORS.danger,
        alignItems: 'center',
        justifyContent: 'center',
    },

    badgeText: {
        color: '#FFFFFF',
        fontSize: 10,
        fontWeight: '700',
    },

    sectionTitle: {
        fontSize: 19,
        fontWeight: '700',
        color: COLORS.text,
    },

    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },

    seeAll: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 2,
    },

    link: {
        color: COLORS.primary,
        fontSize: 13,
        fontWeight: '600',
    },

    row: {
        flexDirection: 'row',
        gap: 12,
    },

    loading: {
        paddingVertical: 60,
        alignItems: 'center',
        gap: 16,
    },

    secondary: {
        color: COLORS.textSecondary,
        fontSize: 12,
    },

    updateRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingVertical: 12,
    },
});
