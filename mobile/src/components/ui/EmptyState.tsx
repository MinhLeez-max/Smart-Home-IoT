import { StyleSheet, Text, View } from 'react-native';
import { Inbox, type LucideIcon } from 'lucide-react-native';
import { COLORS, PANEL } from '@/constants/theme';

export default function EmptyState({ title, description, icon: Icon = Inbox }: {
    title: string;
    description?: string;
    icon?: LucideIcon;
}) {
    return (
        <View style={styles.card}>
            <View style={styles.icon}><Icon size={24} color={COLORS.primaryDark} /></View>
            <Text style={styles.title}>{title}</Text>
            {!!description && <Text style={styles.description}>{description}</Text>}
        </View>
    );
}

const styles = StyleSheet.create({
    card: { ...PANEL, padding: 22, alignItems: 'center', gap: 8 },
    icon: { backgroundColor: COLORS.primaryLight, borderRadius: 14, padding: 11, marginBottom: 2 },
    title: { color: COLORS.text, fontSize: 16, fontWeight: '700', textAlign: 'center' },
    description: { color: COLORS.textSecondary, fontSize: 13, lineHeight: 20, textAlign: 'center' },
});
