
import { useState } from 'react';

import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    KeyboardAvoidingView,
    Platform,
    Alert,
} from 'react-native';

import {
    SafeAreaView,
} from 'react-native-safe-area-context';

import { router } from 'expo-router';

import {
    ArrowLeft,
    User,
    UserPlus,
    Mail,
    Phone,
    Lock,
} from 'lucide-react-native';

import AppInput from '@/components/ui/AppInput';
import AppButton from '@/components/ui/AppButton';
import ErrorMessage from '@/components/ui/ErrorMessage';

import { COLORS } from '@/constants/theme';

import { useAuthStore } from '@/stores/auth.store';

import {
    validateEmail,
    validatePassword,
    validateFullName,
    validatePhone,
    validateConfirmPassword,
} from '@/utils/validation';

interface RegisterForm {
    fullName: string;
    email: string;
    phone: string;
    password: string;
    confirmPassword: string;
}

type FormErrors = Partial<
    Record<keyof RegisterForm, string>
>;

export default function RegisterScreen() {

    const [form, setForm] = useState<RegisterForm>({
        fullName: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: '',
    });

    const [errors, setErrors] =
        useState<FormErrors>({});

    const register = useAuthStore(
        state => state.register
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

    const updateField = (
        field: keyof RegisterForm,
        value: string
    ) => {

        setForm(previous => ({
            ...previous,
            [field]: value,
        }));

        setErrors(previous => ({
            ...previous,
            [field]: undefined,
            ...(field === 'password'
                ? { confirmPassword: undefined }
                : {}),
        }));

        clearError();
    };

    const handleRegister = async () => {

        clearError();

        const newErrors: FormErrors = {
            fullName: validateFullName(form.fullName),
            email: validateEmail(form.email),
            phone: validatePhone(form.phone),
            password: validatePassword(form.password),
            confirmPassword: validateConfirmPassword(
                form.password,
                form.confirmPassword
            ),
        };

        setErrors(newErrors);

        if (
            Object.values(newErrors).some(
                value => Boolean(value)
            )
        ) return;

        const success = await register({
            fullName: form.fullName.trim(),
            email: form.email.trim(),
            phone: form.phone.trim() || undefined,
            password: form.password,
        });

        if (success) {

            setForm(previous => ({
                ...previous,
                password: '',
                confirmPassword: '',
            }));

            Alert.alert(
                'Đăng ký thành công',
                'Bạn có thể đăng nhập bằng tài khoản vừa tạo.',
                [
                    {
                        text: 'Đăng nhập',
                        onPress: goToLogin,
                    },
                ],
                { cancelable: false }
            );
        }
    };

    const goToLogin = () => {

        clearError();

        if (router.canGoBack()) {
            router.back();
        } else {
            router.replace('/(auth)/login');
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

                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={goToLogin}
                        disabled={isLoading}
                    >
                        <ArrowLeft
                            size={22}
                            color={COLORS.primary}
                        />

                        <Text style={styles.link}>
                            Quay lại
                        </Text>
                    </TouchableOpacity>

                    <View style={styles.header}>

                        <View style={styles.logo}>
                            <UserPlus
                                size={36}
                                color={COLORS.primary}
                            />
                        </View>

                        <Text style={styles.title}>
                            Tạo tài khoản
                        </Text>

                        <Text style={styles.description}>
                            Bắt đầu trải nghiệm nhà thông minh.
                        </Text>

                    </View>

                    <ErrorMessage message={error} />

                    <AppInput
                        label="Họ và tên"
                        icon={User}
                        placeholder="Nhập họ và tên"
                        value={form.fullName}
                        error={errors.fullName}
                        editable={!isLoading}
                        onChangeText={value =>
                            updateField('fullName', value)
                        }
                    />

                    <AppInput
                        label="Email"
                        icon={Mail}
                        placeholder="Nhập email"
                        keyboardType="email-address"
                        autoCapitalize="none"
                        autoCorrect={false}
                        value={form.email}
                        error={errors.email}
                        editable={!isLoading}
                        onChangeText={value =>
                            updateField('email', value)
                        }
                    />

                    <AppInput
                        label="Số điện thoại (không bắt buộc)"
                        icon={Phone}
                        placeholder="Nhập số điện thoại"
                        keyboardType="phone-pad"
                        value={form.phone}
                        error={errors.phone}
                        editable={!isLoading}
                        onChangeText={value =>
                            updateField('phone', value)
                        }
                    />

                    <AppInput
                        label="Mật khẩu"
                        icon={Lock}
                        placeholder="Ít nhất 8 ký tự"
                        password
                        autoCapitalize="none"
                        value={form.password}
                        error={errors.password}
                        editable={!isLoading}
                        onChangeText={value =>
                            updateField('password', value)
                        }
                    />

                    <AppInput
                        label="Xác nhận mật khẩu"
                        icon={Lock}
                        placeholder="Nhập lại mật khẩu"
                        password
                        autoCapitalize="none"
                        value={form.confirmPassword}
                        error={errors.confirmPassword}
                        editable={!isLoading}
                        onChangeText={value =>
                            updateField(
                                'confirmPassword',
                                value
                            )
                        }
                    />

                    <AppButton
                        title="Đăng ký"
                        loading={isLoading}
                        onPress={handleRegister}
                    />

                    <View style={styles.loginRow}>

                        <Text style={styles.secondary}>
                            Đã có tài khoản?
                        </Text>

                        <TouchableOpacity
                            onPress={goToLogin}
                            disabled={isLoading}
                        >
                            <Text style={styles.link}>
                                Đăng nhập
                            </Text>
                        </TouchableOpacity>

                    </View>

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
        paddingHorizontal: 24,
        paddingTop: 16,
        paddingBottom: 32,
        gap: 16,
    },

    backButton: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        gap: 8,
    },

    header: {
        alignItems: 'center',
        marginBottom: 8,
        gap: 10,
    },

    logo: {
        width: 76,
        height: 76,
        borderRadius: 22,
        backgroundColor: COLORS.primaryLight,
        alignItems: 'center',
        justifyContent: 'center',
    },

    title: {
        fontSize: 28,
        fontWeight: '800',
        color: COLORS.text,
    },

    description: {
        fontSize: 14,
        textAlign: 'center',
        color: COLORS.textSecondary,
    },

    loginRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 6,
        marginTop: 4,
    },

    secondary: {
        fontSize: 14,
        color: COLORS.textSecondary,
    },

    link: {
        fontSize: 14,
        fontWeight: '700',
        color: COLORS.primary,
    },
});
