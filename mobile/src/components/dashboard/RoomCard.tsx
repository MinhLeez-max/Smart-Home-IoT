
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
} from 'react-native';

import {
    ChevronRight,
    House,
} from 'lucide-react-native';

import { COLORS } from '@/constants/theme';
import { ROOM_CONFIG } from '@/constants/rooms';

import type {
    Room,
} from '@/types/smarthome.types';

interface RoomCardProps {
    room: Room;
    onPress: () => void;
}

export default function RoomCard({
    room,
    onPress,
}: RoomCardProps) {

    const config = ROOM_CONFIG[room.RoomCode] ?? {
        icon: House,
        color: COLORS.primary,
        background: '#DBEAFE',
        description: '',
    };

    const Icon = config.icon;

    const online = room.OnlineControllers > 0;

    const statusColor = online
        ? COLORS.success
        : COLORS.danger;

    return (
        <TouchableOpacity
            style={styles.card}
            activeOpacity={0.8}
            onPress={onPress}
            accessibilityRole="button"
        >

            <View style={styles.header}>

                <View
                    style={[
                        styles.iconContainer,
                        {
                            backgroundColor:
                                config.background,
                        },
                    ]}
                >
                    <Icon
                        size={25}
                        color={config.color}
                    />
                </View>

                <ChevronRight
                    size={18}
                    color={COLORS.textSecondary}
                />

            </View>

            <Text style={styles.name}>
                {room.RoomName}
            </Text>

            <Text style={styles.description}>
                {room.TotalDevices} thiết bị
                {' · '}
                {room.TotalSensors} cảm biến
            </Text>

            <View style={styles.status}>

                <View
                    style={[
                        styles.dot,
                        { backgroundColor: statusColor },
                    ]}
                />

                <Text
                    style={[
                        styles.statusText,
                        { color: statusColor },
                    ]}
                >
                    {online ? 'Online' : 'Offline'}
                </Text>

            </View>

        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    card: {
        flex: 1,
        minWidth: 0,
        backgroundColor: COLORS.surface,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: 14,
        gap: 10,
    },

    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },

    iconContainer: {
        width: 48,
        height: 48,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },

    name: {
        fontSize: 15,
        fontWeight: '700',
        color: COLORS.text,
    },

    description: {
        fontSize: 12,
        lineHeight: 18,
        color: COLORS.textSecondary,
    },

    status: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },

    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },

    statusText: {
        fontSize: 12,
        fontWeight: '600',
    },
});
