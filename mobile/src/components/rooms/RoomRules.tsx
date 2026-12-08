import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ChevronDown, ChevronUp, Info } from 'lucide-react-native';
import { COLORS, PANEL } from '@/constants/theme';

export default function RoomRules({ title, children }: { title: string; children: ReactNode }) {
    const [expanded, setExpanded] = useState(false);
    const Chevron = expanded ? ChevronUp : ChevronDown;
    return (
        <View style={styles.panel}>
            <Pressable accessibilityRole="button" accessibilityState={{ expanded }}
                onPress={() => setExpanded(previous => !previous)} style={styles.header}>
                <Info size={18} color={COLORS.primaryDark} />
                <Text style={styles.title}>{title}</Text>
                <Chevron size={18} color={COLORS.textSecondary} />
            </Pressable>
            {expanded && <View style={styles.content}>{children}</View>}
        </View>
    );
}

const styles = StyleSheet.create({
    panel: { ...PANEL },
    header: { paddingHorizontal: 14, minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 9 },
    title: { flex: 1, color: COLORS.text, fontSize: 14, fontWeight: '800' },
    content: { borderTopColor: COLORS.border, borderTopWidth: 1, padding: 14, gap: 6 },
});
