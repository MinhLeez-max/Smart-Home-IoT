import { StyleSheet, Text, View } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import { COLORS, PANEL } from '@/constants/theme';

export default function StatCard({ title, value, icon: Icon, color, background }: {
    title: string;
    value: number | string;
    icon: LucideIcon;
    color: string;
    background: string;
}) {
    return (
        <View style={styles.card}>
            <View style={[styles.icon, { backgroundColor: background }]}>
                <Icon size={18} color={color} />
            </View>
            <View style={styles.copy}>
                <Text style={styles.value}>{value}</Text>
                <Text style={styles.title}>{title}</Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    card: { ...PANEL, flex: 1, minWidth: 0, minHeight: 82, padding: 10, flexDirection: 'row', alignItems: 'center', gap: 8 },
    icon: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
    copy: { flex: 1, minWidth: 0, gap: 2 },
    value: { fontSize: 23, lineHeight: 27, fontWeight: '800', color: COLORS.text, fontVariant: ['tabular-nums'] },
    title: { fontSize: 11, lineHeight: 15, color: COLORS.textSecondary },
});
