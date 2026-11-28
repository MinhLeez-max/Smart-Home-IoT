
import { useState } from 'react';

import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
    TouchableOpacity,
} from 'react-native';

import {
    SafeAreaView,
} from 'react-native-safe-area-context';

import { router } from 'expo-router';

import {
    House,
    Mail,
    Lock,
} from 'lucide-react-native';

import { LinearGradient } from 'expo-linear-gradient';

import AppInput from '@/components/ui/AppInput';
import AppButton from '@/components/ui/AppButton';
import ErrorMessage from '@/components/ui/ErrorMessage';

import { COLORS } from '@/constants/theme';
import { CONFIG } from '@/constants/config';

import { useAuthStore } from '@/stores/auth.store';

import {
    validateEmail,
    validatePassword,
} from '@/utils/validation';

export default function LoginScreen() {

    const [email, setEmail] = useState('');

    const [password, setPassword] = useState('');

    const [errors, setErrors] = useState<{
        email?: string;
        password?: string;
    }>({});

    const login = useAuthStore(
        state => state.login
    );

    const isLoading = useAuthStore(
        state => state.isLoading
    );

    const error = useAuthStore(
        state => state.error
    );

    const clearError = useAuthStore(
        state => state.clearError
    );

    const handleLogin = async () => {

        clearError();

        const emailError = validateEmail(email);

        const passwordError =
            validatePassword(password);

        setErrors({
            email: emailError,
            password: passwordError,
        });

        if (emailError || passwordError) return;

        const success = await login({
            email: email.trim(),
            password,
        });

        if (success) {
            setPassword('');
            // Root Layout tự chuyển sang Dashboard
        }
    };

    return (
        <SafeAreaView style={styles.container}>

            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={
                    Platform.OS === 'ios'
                        ? 'padding'
                        : undefined
                }
            >
                <ScrollView
                    contentContainerStyle={styles.content}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >

                    <View style={styles.header}>

                        <LinearGradient
                            colors={[
                                COLORS.primary,
                                COLORS.primaryDark,
                            ]}
                            style={styles.logo}
                        >
                            <House
                                size={46}
                                color={COLORS.white}
                                strokeWidth={1.8}
                            />
                        </LinearGradient>

                        <Text style={styles.appName}>
                            Smart Home
                        </Text>

                        <Text style={styles.subtitle}>
                            Ngôi nhà trong tầm tay
                        </Text>

                    </View>

                    <View style={styles.form}>

                        <Text style={styles.title}>
                            Chào mừng trở lại!
                        </Text>

                        <Text style={styles.description}>
                            Đăng nhập để quản lý ngôi nhà của bạn.
                        </Text>

                        <ErrorMessage message={error} />

                        <AppInput
                            label="Email"
                            icon={Mail}
                            placeholder="Nhập email"
                            value={email}
                            error={errors.email}
                            keyboardType="email-address"
                            autoCapitalize="none"
                            autoCorrect={false}
                            editable={!isLoading}
                            onChangeText={value => {
                                setEmail(value);
                                setErrors(previous => ({
                                    ...previous,
                                    email: undefined,
                                }));
                                clearError();
                            }}
                        />

                        <AppInput
                            label="Mật khẩu"
                            icon={Lock}
                            placeholder="Nhập mật khẩu"
                            password
                            value={password}
                            error={errors.password}
                            autoCapitalize="none"
                            editable={!isLoading}
                            onChangeText={value => {
                                setPassword(value);
                                setErrors(previous => ({
                                    ...previous,
                                    password: undefined,
                                }));
                                clearError();
                            }}
                        />

                        <AppButton
                            title="Đăng nhập"
                            onPress={handleLogin}
                            loading={isLoading}
                        />

                        <View style={styles.registerRow}>

                            <Text style={styles.secondary}>
                                Chưa có tài khoản?
                            </Text>

                            <TouchableOpacity
                                disabled={isLoading}
                                onPress={() => {
                                    clearError();
                                    router.push(
                                        '/(auth)/register'
                                    );
                                }}
                            >
                                <Text style={styles.link}>
                                    Đăng ký
                                </Text>
                            </TouchableOpacity>

                        </View>

                    </View>

                    <Text style={styles.footer}>
                        Smart Home v{CONFIG.APP_VERSION}
                    </Text>

                </ScrollView>
            </KeyboardAvoidingView>

        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },

    content: {
        flexGrow: 1,
        justifyContent: 'center',
        paddingHorizontal: 24,
        paddingVertical: 24,
    },

    header: {
        alignItems: 'center',
        marginBottom: 36,
    },

    logo: {
        width: 92,
        height: 92,
        borderRadius: 26,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 18,
    },

    appName: {
        fontSize: 32,
        fontWeight: '800',
        color: COLORS.text,
    },

    subtitle: {
        fontSize: 14,
        color: COLORS.textSecondary,
        marginTop: 8,
    },

    form: {
        gap: 18,
    },

    title: {
        fontSize: 25,
        fontWeight: '700',
        color: COLORS.text,
    },

    description: {
        fontSize: 14,
        lineHeight: 22,
        color: COLORS.textSecondary,
        marginTop: -8,
    },

    registerRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 6,
    },

    secondary: {
        color: COLORS.textSecondary,
        fontSize: 14,
    },

    link: {
        color: COLORS.primary,
        fontSize: 14,
        fontWeight: '700',
    },

    footer: {
        textAlign: 'center',
        color: COLORS.textLight,
        fontSize: 12,
        marginTop: 40,
    },
});
