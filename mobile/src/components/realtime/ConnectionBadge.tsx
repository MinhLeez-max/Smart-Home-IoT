
import {
    View,
    Text,
    StyleSheet,
} from 'react-native';

import {
    Wifi,
    WifiOff,
    RefreshCw,
} from 'lucide-react-native';

import { useRealtimeStore } from '@/stores/realtime.store';

export default function ConnectionBadge() {

    const connection = useRealtimeStore(
        state => state.connection
    );

    const mqttConnected = useRealtimeStore(
        state => state.mqttConnected
    );

    const connected = connection === 'connected';

    const ready =
        connected && mqttConnected !== false;

    const color = ready
        ? '#16A34A'
        : connection === 'connecting'
        ? '#D97706'
        : '#DC2626';

    const background = ready
        ? '#DCFCE7'
        : connection === 'connecting'
        ? '#FEF3C7'
        : '#FEE2E2';

    const Icon = ready
        ? Wifi
        : connection === 'connecting'
        ? RefreshCw
        : WifiOff;

    const label = ready
        ? 'Realtime'
        : connected
        ? 'MQTT mất kết nối'
        : connection === 'connecting'
        ? 'Đang kết nối'
        : 'Mất kết nối';

    return (
        <View style={[
            styles.badge,
            { backgroundColor: background },
        ]}>

            <Icon
                size={14}
                color={color}
            />

            <Text style={[
                styles.text,
                { color },
            ]}>
                {label}
            </Text>

        </View>
    );
}

const styles = StyleSheet.create({
    badge: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        borderRadius: 20,
        paddingHorizontal: 10,
        paddingVertical: 6,
        gap: 5,
    },

    text: {
        fontSize: 11,
        fontWeight: '700',
    },
});
