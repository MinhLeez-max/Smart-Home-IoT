
import { useState } from 'react';

import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    type TextInputProps,
} from 'react-native';

import {
    Eye,
    EyeOff,
    type LucideIcon,
} from 'lucide-react-native';

import { COLORS } from '@/constants/theme';

interface AppInputProps extends TextInputProps {
    label: string;
    icon?: LucideIcon;
    error?: string;
    password?: boolean;
}

export default function AppInput({
    label,
    icon: Icon,
    error,
    password = false,
    style,
    onFocus,
    onBlur,
    ...props
}: AppInputProps) {

    const [showPassword, setShowPassword] =
        useState(false);

    const [focused, setFocused] =
        useState(false);

    return (
        <View style={styles.container}>

            <Text style={styles.label}>
                {label}
            </Text>

            <View
                style={[
                    styles.inputContainer,
                    {
                        borderColor: error
                            ? COLORS.danger
                            : focused
                            ? COLORS.primary
                            : COLORS.border,
                    },
                ]}
            >
                {Icon && (
                    <Icon
                        size={20}
                        color={
                            focused
                                ? COLORS.primary
                                : COLORS.textSecondary
                        }
                    />
                )}

                <TextInput
                    {...props}
                    accessibilityLabel={props.accessibilityLabel ?? label}
                    style={[styles.input, style]}
                    placeholderTextColor={
                        COLORS.textLight
                    }
                    secureTextEntry={
                        password
                            ? !showPassword
                            : props.secureTextEntry
                    }
                    onFocus={event => {
                        setFocused(true);
                        onFocus?.(event);
                    }}
                    onBlur={event => {
                        setFocused(false);
                        onBlur?.(event);
                    }}
                />

                {password && (
                    <TouchableOpacity
                        onPress={() =>
                            setShowPassword(
                                previous => !previous
                            )
                        }
                        accessibilityLabel={
                            showPassword
                                ? 'Ẩn mật khẩu'
                                : 'Hiện mật khẩu'
                        }
                        hitSlop={10}
                    >
                        {showPassword ? (
                            <EyeOff
                                size={20}
                                color={COLORS.textSecondary}
                            />
                        ) : (
                            <Eye
                                size={20}
                                color={COLORS.textSecondary}
                            />
                        )}
                    </TouchableOpacity>
                )}

            </View>

            {error ? (
                <Text style={styles.error}>
                    {error}
                </Text>
            ) : null}

        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        gap: 8,
    },

    label: {
        fontSize: 14,
        fontWeight: '600',
        color: COLORS.text,
    },

    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.surface,
        borderWidth: 1.2,
        borderRadius: 14,
        minHeight: 54,
        paddingHorizontal: 14,
        gap: 12,
    },

    input: {
        flex: 1,
        fontSize: 15,
        color: COLORS.text,
        paddingVertical: 14,
    },

    error: {
        color: COLORS.danger,
        fontSize: 12,
    },
});
