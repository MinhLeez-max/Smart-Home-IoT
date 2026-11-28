
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
} from 'react-native';

import {
    TriangleAlert,
    X,
} from 'lucide-react-native';

import { useRealtimeStore } from '@/stores/realtime.store';

const ROOM_NAMES: Record<string, string> = {
    livingroom: 'Phòng khách',
    bedroom: 'Phòng ngủ',
    kitchen: 'Nhà bếp',
    security: 'Cửa và an ninh',
    garden: 'Sân vườn',
};

export default function RealtimeAlert() {

    const alert = useRealtimeStore(
        state => state.latestAlert
    );

    const clear = useRealtimeStore(
        state => state.clearLatestAlert
    );

    if (!alert) {
        return null;
    }

    return (
        <View style={styles.container}>

            <TriangleAlert
                size={24}
                color="#DC2626"
            />

            <View style={styles.content}>

                <Text style={styles.title}>
                    Cảnh báo · {
                        ROOM_NAMES[alert.room] ??
                        alert.room
                    }
                </Text>

                <Text style={styles.message}>
                    {alert.message}
                </Text>

                <Text style={styles.time}>
                    {new Date(
                        alert.timestamp
                    ).toLocaleTimeString('vi-VN')}
                </Text>

            </View>

            <TouchableOpacity
                onPress={clear}
                accessibilityLabel="Đóng thông báo"
                style={styles.close}
            >
                <X
                    size={20}
                    color="#991B1B"
                />
            </TouchableOpacity>

        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FEE2E2',
        borderBottomWidth: 1,
        borderBottomColor: '#FECACA',
        paddingHorizontal: 16,
        paddingVertical: 12,
        gap: 12,
    },

    content: {
        flex: 1,
        gap: 4,
    },

    title: {
        fontSize: 14,
        fontWeight: '800',
        color: '#991B1B',
    },

    message: {
        fontSize: 13,
        color: '#B91C1C',
    },

    time: {
        fontSize: 11,
        color: '#991B1B',
    },

    close: {
        padding: 8,
    },
});
