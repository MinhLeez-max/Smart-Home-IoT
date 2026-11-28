
import {
    View,
    Text,
    StyleSheet,
} from 'react-native';

import type { LucideIcon } from 'lucide-react-native';

import { COLORS } from '@/constants/theme';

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
                {value ?? '--'}

                {value !== null && (
                    <Text style={styles.unit}>
                        {' '}{unit}
                    </Text>
                )}
            </Text>

            {!online && (
                <Text style={styles.offline}>
                    Ngoại tuyến · Dữ liệu cũ
                </Text>
            )}

        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        flex: 1,
        minWidth: 0,
        padding: 16,
        borderRadius: 18,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        gap: 10,
    },

    iconBox: {
        width: 46,
        height: 46,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },

    title: {
        fontSize: 13,
        color: COLORS.textSecondary,
    },

    value: {
        fontSize: 26,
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
