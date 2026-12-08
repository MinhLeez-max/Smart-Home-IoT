
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
} from 'react-native';

import {
    Bot,
    Hand,
} from 'lucide-react-native';

import { COLORS } from '@/constants/theme';

type Mode = 'AUTO' | 'MANUAL';

interface ModeSelectorProps {
    mode: Mode;
    online: boolean;
    pending?: boolean;
    disabled?: boolean;
    onChange: (mode: Mode) => void;
}

export default function ModeSelector({
    mode,
    online,
    pending = false,
    disabled = false,
    onChange,
}: ModeSelectorProps) {

    const options = [
        {
            value: 'AUTO' as const,
            label: 'Tự động',
            icon: Bot,
        },
        {
            value: 'MANUAL' as const,
            label: 'Thủ công',
            icon: Hand,
        },
    ];

    return (
        <View style={styles.container}>

            <View style={styles.row}>

                {options.map(item => {

                    const active = mode === item.value;
                    const Icon = item.icon;

                    return (
                        <TouchableOpacity
                            accessibilityRole="button"
                            accessibilityState={{ selected: active, disabled: !online || pending || disabled || active }}
                            key={item.value}
                            disabled={
                                !online
                                || pending
                                || disabled
                                || active
                            }
                            onPress={() =>
                                onChange(item.value)
                            }
                            style={[
                                styles.button,
                                active && styles.active,
                                !online && { opacity: 0.5 },
                            ]}
                        >

                            <Icon
                                size={21}
                                color={active
                                    ? '#FFFFFF'
                                    : COLORS.textSecondary}
                            />

                            <Text style={[
                                styles.label,
                                active && styles.activeLabel,
                            ]}>
                                {item.label}
                            </Text>

                        </TouchableOpacity>
                    );
                })}

            </View>

            {pending ? (
                <ActivityIndicator
                    color={COLORS.primary}
                />
            ) : (
                <Text style={styles.description}>
                    {mode === 'AUTO'
                        ? 'Thiết bị hoạt động theo dữ liệu cảm biến.'
                        : 'Thiết bị được điều khiển bởi người dùng.'}
                </Text>
            )}

        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        gap: 12,
    },

    row: {
        flexDirection: 'row',
        gap: 5,
        padding: 4,
        borderRadius: 16,
        backgroundColor: COLORS.subtle,
    },

    button: {
        flex: 1,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 12,
        gap: 8,
        borderRadius: 14,
        backgroundColor: COLORS.subtle,
        borderWidth: 1,
        borderColor: COLORS.subtle,
    },

    active: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
    },

    label: {
        fontSize: 14,
        fontWeight: '600',
        color: COLORS.textSecondary,
    },

    activeLabel: {
        color: '#FFFFFF',
    },

    description: {
        fontSize: 12,
        lineHeight: 19,
        color: COLORS.textSecondary,
    },
});
