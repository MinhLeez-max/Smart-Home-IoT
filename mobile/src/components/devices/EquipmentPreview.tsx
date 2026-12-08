import { StyleSheet, Text, View } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import { COLORS, PANEL } from '@/constants/theme';

export default function EquipmentPreview({ title, status, icon: Icon, tone = 'neutral', metrics = [] }: {
    title: string;
    status: string;
    icon: LucideIcon;
    tone?: 'neutral' | 'active' | 'attention';
    metrics?: { label: string; value: string }[];
}) {
    const background = tone === 'active' ? COLORS.primaryLight : tone === 'attention' ? COLORS.warningLight : COLORS.subtle;
    const accent = tone === 'active' ? COLORS.primaryDark : tone === 'attention' ? '#92400E' : COLORS.textSecondary;
    return (
        <View style={styles.panel}>
            <View style={styles.row}>
                <View style={[styles.icon, { backgroundColor: background }]}>
                    <Icon size={27} color={accent} />
                </View>
                <View style={styles.copy}>
                    <Text style={styles.title}>{title}</Text>
                    <Text style={[styles.status, { color: accent }]}>{status}</Text>
                </View>
            </View>
            {!!metrics.length && <View style={styles.metrics}>
                {metrics.map(item => <View key={item.label} style={styles.metric}>
                    <Text style={styles.value}>{item.value}</Text>
                    <Text style={styles.caption}>{item.label}</Text>
                </View>)}
            </View>}
        </View>
    );
}

const styles = StyleSheet.create({
    panel: { ...PANEL, padding: 15, gap: 13 },
    row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    icon: { width: 53, height: 53, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
    copy: { flex: 1, gap: 5 },
    title: { fontSize: 16, color: COLORS.text, fontWeight: '800' },
    status: { fontSize: 13, fontWeight: '700' },
    metrics: { flexDirection: 'row', borderTopWidth: 1, borderColor: COLORS.border, paddingTop: 12, gap: 8 },
    metric: { flex: 1, gap: 3 },
    value: { fontSize: 15, fontWeight: '800', color: COLORS.text },
    caption: { fontSize: 11, color: COLORS.textSecondary },
});
