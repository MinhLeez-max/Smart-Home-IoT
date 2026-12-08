import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Activity, ArrowLeft, Cpu, House, Power } from 'lucide-react-native';
import { COLORS, PANEL, SCREEN_CONTENT } from '@/constants/theme';
import { ROOM_CONFIG } from '@/constants/rooms';
import { useRoomControl } from '@/hooks/useRoomControl';
import LivingRoom from '@/components/rooms/LivingRoom';
import Bedroom from '@/components/rooms/Bedroom';
import Kitchen from '@/components/rooms/Kitchen';
import Security from '@/components/rooms/Security';
import Garden from '@/components/rooms/Garden';
import ErrorMessage from '@/components/ui/ErrorMessage';
import AppButton from '@/components/ui/AppButton';
import EmptyState from '@/components/ui/EmptyState';

const ROOM_VIEWS = {
    livingroom: LivingRoom, bedroom: Bedroom, kitchen: Kitchen, security: Security, garden: Garden,
};

export default function RoomDetailScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const roomId = Number(id);
    return <RoomDetailContent key={roomId} roomId={roomId} />;
}

function RoomDetailContent({ roomId }: { roomId: number }) {
    const control = useRoomControl(roomId);
    const { room, loading, refreshing, error, refresh } = control;
    const config = room ? ROOM_CONFIG[room.RoomCode] : undefined;
    const Icon = config?.icon ?? House;
    const RoomView = room ? ROOM_VIEWS[room.RoomCode] : undefined;
    const connected = room?.controllers.filter(controller => controller.IsOnline).length ?? 0;

    return (
        <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
            <ScrollView contentContainerStyle={SCREEN_CONTENT}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={COLORS.primary} />}>
                <Pressable accessibilityRole="button" accessibilityLabel="Quay lại danh sách phòng"
                    style={styles.back} onPress={() => {
                        if (router.canGoBack()) router.back();
                        else router.replace('/(tabs)/rooms');
                    }}>
                    <ArrowLeft size={19} color={COLORS.primaryDark} />
                    <Text style={styles.backLabel}>Các phòng</Text>
                </Pressable>
                {loading && !room && <ActivityIndicator color={COLORS.primary} />}
                {!room && !loading && <>
                    <ErrorMessage message={error} />
                    <EmptyState title="Chưa tải được phòng" icon={House} />
                    <AppButton title="Thử lại" variant="outline" onPress={refresh} />
                </>}
                {room && <>
                    <View style={styles.hero}>
                        <View style={styles.heroRow}>
                            <View style={[styles.heroIcon, { backgroundColor: config?.background ?? COLORS.primaryLight }]}>
                                <Icon size={27} color={config?.color ?? COLORS.primary} />
                            </View>
                            <View style={styles.heroCopy}>
                                <Text accessibilityRole="header" style={styles.title}>{room.RoomName}</Text>
                                <Text style={styles.heroSubtitle}>{room.devices.length} thiết bị · {room.sensors.length} cảm biến</Text>
                            </View>
                        </View>
                        <View style={styles.heroFooter}>
                            <Cpu size={16} color={COLORS.deepMuted} />
                            <Text style={styles.heroSubtitle}>{room.controllers.length
                                ? `${connected}/${room.controllers.length} bộ điều khiển trực tuyến` : 'Chưa có bộ điều khiển'}</Text>
                        </View>
                    </View>
                    {RoomView ? <RoomView key={roomId} control={control} /> : <>
                        <ErrorMessage message={error} />
                        {room.sensors.map(sensor => <View key={sensor.SensorId} style={styles.fallback}>
                            <Activity size={20} color={COLORS.primary} />
                            <Text style={styles.fallbackName}>{sensor.SensorName}</Text>
                            <Text style={styles.fallbackValue}>{sensor.SensorValue === null ? '—' : `${sensor.SensorValue} ${sensor.Unit ?? ''}`}</Text>
                        </View>)}
                        {room.devices.map(device => <View key={device.DeviceId} style={styles.fallback}>
                            <Power size={20} color={COLORS.primary} />
                            <Text style={styles.fallbackName}>{device.DeviceName}</Text>
                            <Text style={styles.fallbackValue}>{!device.IsOnline ? 'Ngoại tuyến'
                                : device.StateValue === null ? 'Chưa xác định' : device.StateValue ? 'Đang bật' : 'Đang tắt'}</Text>
                        </View>)}
                    </>}
                </>}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: COLORS.background },
    back: { alignSelf: 'flex-start', minHeight: 43, flexDirection: 'row', alignItems: 'center', paddingRight: 14, gap: 7 },
    backLabel: { color: COLORS.primaryDark, fontSize: 14, fontWeight: '700' },
    hero: { backgroundColor: COLORS.deep, borderRadius: 22, padding: 17, gap: 14 },
    heroRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    heroIcon: { width: 52, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
    heroCopy: { flex: 1, gap: 4 },
    title: { color: COLORS.white, fontSize: 25, fontWeight: '800', letterSpacing: -0.6 },
    heroSubtitle: { color: COLORS.deepMuted, fontSize: 12, fontWeight: '600' },
    heroFooter: { flexDirection: 'row', alignItems: 'center', gap: 8, borderTopWidth: 1, borderTopColor: '#34564A', paddingTop: 12 },
    fallback: { ...PANEL, padding: 13, flexDirection: 'row', alignItems: 'center', gap: 10 },
    fallbackName: { flex: 1, color: COLORS.text, fontSize: 14, fontWeight: '700' },
    fallbackValue: { color: COLORS.textSecondary, fontSize: 13 },
});
