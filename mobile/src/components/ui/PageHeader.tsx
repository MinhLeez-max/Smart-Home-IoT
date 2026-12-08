import { type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS } from '@/constants/theme';

export default function PageHeader({ title, subtitle, action }: {
    title: string;
    subtitle?: string;
    action?: ReactNode;
}) {
    return (
        <View style={styles.header}>
            <View style={styles.copy}>
                <Text accessibilityRole="header" style={styles.title}>{title}</Text>
                {!!subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
            </View>
            {action}
        </View>
    );
}

const styles = StyleSheet.create({
    header: { flexDirection: 'row', alignItems: 'center', gap: 14 },
    copy: { flex: 1, gap: 4 },
    title: { color: COLORS.text, fontSize: 30, fontWeight: '800', letterSpacing: -0.9 },
    subtitle: { color: COLORS.textSecondary, fontSize: 13, lineHeight: 19 },
});
