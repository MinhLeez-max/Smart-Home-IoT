
import {
    View,
    Text,
    StyleSheet,
} from 'react-native';

import type {
    LucideIcon,
} from 'lucide-react-native';

import { COLORS } from '@/constants/theme';

interface StatCardProps {
    title: string;
    value: number | string;
    icon: LucideIcon;
    color: string;
    background: string;
}

export default function StatCard({
    title,
    value,
    icon: Icon,
    color,
    background,
}: StatCardProps) {

    return (
        <View style={styles.card}>

            <View
                style={[
                    styles.iconContainer,
                    { backgroundColor: background },
                ]}
            >
                <Icon size={23} color={color} />
            </View>

            <Text style={styles.value}>
                {value}
            </Text>

            <Text style={styles.title}>
                {title}
            </Text>

        </View>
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
        padding: 16,
        gap: 10,
    },

    iconContainer: {
        width: 44,
        height: 44,
        borderRadius: 13,
        alignItems: 'center',
        justifyContent: 'center',
    },

    value: {
        fontSize: 28,
        fontWeight: '800',
        color: COLORS.text,
    },

    title: {
        fontSize: 13,
        color: COLORS.textSecondary,
    },
});
