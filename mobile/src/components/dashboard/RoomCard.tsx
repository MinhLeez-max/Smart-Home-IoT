import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ChevronRight, House } from 'lucide-react-native';
import { COLORS, PANEL } from '@/constants/theme';
import { ROOM_CONFIG } from '@/constants/rooms';
import type { Room } from '@/types/smarthome.types';

export default function RoomCard({ room, onPress, compact = false }: {
    room: Room;
    onPress: () => void;
    compact?: boolean;
}) {
    const config = ROOM_CONFIG[room.RoomCode];
    const Icon = config?.icon ?? House;
    const online = room.OnlineControllers > 0;
    const status = room.TotalControllers === 0 ? 'Chưa có mạch'
        : online ? 'Trực tuyến' : 'Ngoại tuyến';
    const statusColor = online ? COLORS.primaryDark : COLORS.textSecondary;

    return (
        <Pressable accessibilityRole="button" accessibilityLabel={room.RoomName} accessibilityHint={status}
            onPress={onPress} style={({ pressed }) => [styles.card, compact && styles.compact, pressed && styles.pressed]}>
            <View style={[styles.icon, { backgroundColor: config?.background ?? COLORS.primaryLight }]}>
                <Icon size={compact ? 21 : 24} color={config?.color ?? COLORS.primary} strokeWidth={1.9} />
            </View>
            <View style={styles.info}>
                <Text style={styles.title}>{room.RoomName}</Text>
                <Text style={styles.description}>{room.TotalDevices} thiết bị · {room.TotalSensors} cảm biến</Text>
            </View>
            <View style={[styles.status, { backgroundColor: online ? COLORS.primaryLight : COLORS.subtle }]}>
                <View style={[styles.dot, { backgroundColor: statusColor }]} />
                <Text style={[styles.statusLabel, { color: statusColor }]}>{status}</Text>
            </View>
            <ChevronRight size={16} color={COLORS.textLight} />
        </Pressable>
    );
}

const styles = StyleSheet.create({
    card: { ...PANEL, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 77 },
    compact: { minHeight: 68, paddingVertical: 10 },
    pressed: { backgroundColor: COLORS.subtle },
    icon: { width: 43, height: 43, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
    info: { flex: 1, minWidth: 0, gap: 4 },
    title: { fontSize: 15, fontWeight: '800', color: COLORS.text },
    description: { fontSize: 11, color: COLORS.textSecondary },
    status: { paddingHorizontal: 7, paddingVertical: 5, borderRadius: 999, gap: 4, flexDirection: 'row', alignItems: 'center' },
    statusLabel: { fontSize: 10, fontWeight: '700' },
    dot: { height: 5, width: 5, borderRadius: 3 },
});
