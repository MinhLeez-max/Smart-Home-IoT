import { Pressable, StyleSheet, Text, View } from 'react-native';
import { TriangleAlert, X } from 'lucide-react-native';
import { useRealtimeStore } from '@/stores/realtime.store';

const ROOM_NAMES = {
    livingroom: 'Phòng khách',
    bedroom: 'Phòng ngủ',
    kitchen: 'Nhà bếp',
    security: 'Cửa và an ninh',
    garden: 'Sân vườn',
};

const DANGER_TYPES = new Set(['GAS_LEAK', 'HIGH_TEMPERATURE', 'INTRUSION', 'WATER_LEAK']);

export default function RealtimeAlert() {
    const alert = useRealtimeStore(state => state.latestAlert);
    const clear = useRealtimeStore(state => state.clearLatestAlert);
    if (!alert) return null;

    const danger = DANGER_TYPES.has(alert.type);
    const color = danger ? '#991B1B' : '#92400E';
    return (
        <View accessibilityRole="alert" style={[styles.container, danger && styles.danger]}>
            <View style={[styles.icon, { backgroundColor: danger ? '#FECACA' : '#FDE68A' }]}>
                <TriangleAlert size={19} color={color} />
            </View>
            <View style={styles.content}>
                <Text style={[styles.room, { color }]}>{ROOM_NAMES[alert.room]}</Text>
                <Text style={[styles.title, { color }]}>{alert.title ?? 'Cảnh báo thiết bị'}</Text>
                <Text style={[styles.message, { color }]}>{alert.message}</Text>
            </View>
            <Pressable accessibilityRole="button" onPress={clear} accessibilityLabel="Đóng thông báo"
                hitSlop={8} style={styles.close}>
                <X size={18} color={color} />
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row', alignItems: 'flex-start', gap: 10,
        backgroundColor: '#FFF7E4', borderColor: '#FDE68A', borderWidth: 1,
        borderRadius: 15, marginHorizontal: 12, marginVertical: 8, padding: 11,
    },
    danger: { backgroundColor: '#FFF0F0', borderColor: '#FECACA' },
    icon: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
    content: { flex: 1, gap: 2 },
    room: { fontSize: 11, fontWeight: '700' },
    title: { fontSize: 14, fontWeight: '800' },
    message: { fontSize: 13, lineHeight: 18 },
    close: { padding: 5 },
});
