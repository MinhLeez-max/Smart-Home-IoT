import { Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS } from '@/constants/theme';

export default function FilterOptions<T extends string | number>({
    label, value, options, onChange,
}: {
    label: string;
    value: T;
    options: readonly { value: T; label: string }[];
    onChange: (value: T) => void;
}) {
    return (
        <View style={styles.group}>
            <Text style={styles.label}>{label}</Text>
            <View style={styles.options}>
                {options.map(option => {
                    const selected = option.value === value;
                    return (
                        <Pressable
                            key={option.value}
                            accessibilityRole="button"
                            accessibilityState={{ selected }}
                            onPress={() => onChange(option.value)}
                            style={[styles.option, selected && styles.selected]}
                        >
                            <Text style={[styles.text, selected && styles.selectedText]}>{option.label}</Text>
                        </Pressable>
                    );
                })}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    group: { gap: 8 },
    label: { color: COLORS.text, fontSize: 14, fontWeight: '700' },
    options: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    option: {
        paddingHorizontal: 12, paddingVertical: 10, borderRadius: 12,
        backgroundColor: COLORS.surface, borderColor: COLORS.border, borderWidth: 1,
    },
    selected: { backgroundColor: COLORS.primaryLight, borderColor: COLORS.primary },
    text: { color: COLORS.textSecondary, fontWeight: '600' },
    selectedText: { color: COLORS.primaryDark },
});
