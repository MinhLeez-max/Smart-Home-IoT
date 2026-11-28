
import {
    TouchableOpacity,
    Text,
    ActivityIndicator,
    StyleSheet,
} from 'react-native';

import { COLORS } from '@/constants/theme';

interface AppButtonProps {
    title: string;
    onPress: () => void;
    loading?: boolean;
    disabled?: boolean;
    variant?: 'primary' | 'outline' | 'danger';
}

export default function AppButton({
    title,
    onPress,
    loading = false,
    disabled = false,
    variant = 'primary',
}: AppButtonProps) {

    const isDisabled = disabled || loading;

    const backgroundColor =
        variant === 'outline'
            ? COLORS.surface
            : variant === 'danger'
            ? COLORS.danger
            : COLORS.primary;

    const textColor =
        variant === 'outline'
            ? COLORS.primary
            : COLORS.white;

    return (
        <TouchableOpacity
            onPress={onPress}
            disabled={isDisabled}
            activeOpacity={0.8}
            accessibilityRole="button"
            style={[
                styles.button,
                {
                    backgroundColor,
                    borderColor:
                        variant === 'outline'
                            ? COLORS.primary
                            : backgroundColor,
                    opacity: isDisabled ? 0.6 : 1,
                },
            ]}
        >
            {loading ? (
                <ActivityIndicator
                    color={textColor}
                />
            ) : (
                <Text
                    style={[
                        styles.title,
                        { color: textColor },
                    ]}
                >
                    {title}
                </Text>
            )}
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    button: {
        minHeight: 52,
        borderRadius: 14,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 16,
    },

    title: {
        fontSize: 16,
        fontWeight: '600',
    },
});
