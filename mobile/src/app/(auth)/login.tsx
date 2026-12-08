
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
    Mail,
    Lock,
} from 'lucide-react-native';

import AuthCover from '@/components/ui/AuthCover';

import AppInput from '@/components/ui/AppInput';
import AppButton from '@/components/ui/AppButton';
import ErrorMessage from '@/components/ui/ErrorMessage';

import { COLORS, PANEL, SCREEN_CONTENT } from '@/constants/theme';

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

                    <AuthCover />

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


                </ScrollView>
            </KeyboardAvoidingView>

        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.background },
    content: { ...SCREEN_CONTENT, maxWidth: 480, flexGrow: 1, justifyContent: 'center' },
    form: { ...PANEL, padding: 18, gap: 15 },
    title: { color: COLORS.text, fontSize: 25, fontWeight: '800', letterSpacing: -0.6 },
    description: { color: COLORS.textSecondary, fontSize: 13, lineHeight: 19, marginTop: -7 },
    registerRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 6, minHeight: 40 },
    secondary: { color: COLORS.textSecondary, fontSize: 13 },
    link: { color: COLORS.primaryDark, fontWeight: '800', fontSize: 14 },
});
