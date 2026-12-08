
import {
    View,
    Text,
    StyleSheet,
} from 'react-native';

import type { LucideIcon } from 'lucide-react-native';

import { COLORS, PANEL } from '@/constants/theme';

interface SensorCardProps {
    title: string;
    value: number | string | null;
    unit?: string;
    icon: LucideIcon;
    color: string;
    online?: boolean;
}

export default function SensorCard({
    title,
    value,
    unit = '',
    icon: Icon,
    color,
    online = true,
}: SensorCardProps) {

    return (
        <View style={styles.card}>

            <View style={[
                styles.iconBox,
                { backgroundColor: `${color}15` },
            ]}>
                <Icon size={25} color={color} />
            </View>

            <Text style={styles.title}>
                {title}
            </Text>

            <Text style={styles.value}>
                {typeof value === 'number' ? value.toLocaleString('vi-VN', { maximumFractionDigits: 2 }) : value ?? '?'}

                {value !== null && (
                    <Text style={styles.unit}>
                        {' '}{unit}
                    </Text>
                )}
            </Text>

            {!online && (
                <Text style={styles.offline}>
                    {value === null ? 'Ngoại tuyến' : 'Số đo lần cuối'}
                </Text>
            )}

        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        flex: 1,
        minWidth: 0,
        ...PANEL,
        padding: 13,
        gap: 10,
    },

    iconBox: {
        width: 39,
        height: 39,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },

    title: {
        fontSize: 13,
        color: COLORS.textSecondary,
    },

    value: {
        fontSize: 25,
        fontVariant: ['tabular-nums'],
        fontWeight: '800',
        color: COLORS.text,
    },

    unit: {
        fontSize: 15,
        fontWeight: '500',
        color: COLORS.textSecondary,
    },

    offline: {
        fontSize: 11,
        color: COLORS.danger,
    },
});
