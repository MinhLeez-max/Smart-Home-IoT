
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Alert,
} from 'react-native';

import {
    SafeAreaView,
} from 'react-native-safe-area-context';

import {
    User,
    Mail,
    Phone,
    ShieldCheck,
} from 'lucide-react-native';

import { COLORS } from '@/constants/theme';

import { useAuthStore } from '@/stores/auth.store';

import AppButton from '@/components/ui/AppButton';

export default function ProfileScreen() {

    const user = useAuthStore(
        state => state.user
    );

    const logout = useAuthStore(
        state => state.logout
    );

    const isLoading = useAuthStore(
        state => state.isLoading
    );

    const handleLogout = () => {

        Alert.alert(
            'Đăng xuất',
            'Bạn có muốn đăng xuất khỏi ứng dụng?',
            [
                {
                    text: 'Hủy',
                    style: 'cancel',
                },
                {
                    text: 'Đăng xuất',
                    style: 'destructive',
                    onPress: () => {
                        void logout();
                    },
                },
            ]
        );
    };

    return (
        <SafeAreaView
            style={styles.container}
            edges={['top', 'left', 'right']}
        >

            <ScrollView
                contentContainerStyle={styles.content}
            >

                <Text style={styles.title}>
                    Cá nhân
                </Text>

                <View style={styles.profile}>

                    <View style={styles.avatar}>

                        <User
                            size={44}
                            color={COLORS.primary}
                        />

                    </View>

                    <Text style={styles.name}>
                        {user?.FullName}
                    </Text>

                    <Text style={styles.secondary}>
                        {user?.Email}
                    </Text>

                    <View style={styles.role}>

                        <ShieldCheck
                            size={16}
                            color={COLORS.primary}
                        />

                        <Text style={styles.roleText}>
                            {user?.RoleName === 'ADMIN'
                                ? 'Quản trị viên'
                                : 'Thành viên'}
                        </Text>

                    </View>

                </View>

                <View style={styles.card}>

                    <View style={styles.row}>

                        <Mail
                            size={22}
                            color={COLORS.primary}
                        />

                        <View style={{ flex: 1, gap: 5 }}>

                            <Text style={styles.secondary}>
                                Email
                            </Text>

                            <Text style={styles.value}>
                                {user?.Email}
                            </Text>

                        </View>

                    </View>

                    <View style={styles.divider} />

                    <View style={styles.row}>

                        <Phone
                            size={22}
                            color={COLORS.primary}
                        />

                        <View style={{ flex: 1, gap: 5 }}>

                            <Text style={styles.secondary}>
                                Số điện thoại
                            </Text>

                            <Text style={styles.value}>
                                {user?.Phone || 'Chưa cập nhật'}
                            </Text>

                        </View>

                    </View>

                </View>

                <AppButton
                    title="Đăng xuất"
                    variant="danger"
                    loading={isLoading}
                    onPress={handleLogout}
                />

                <Text style={styles.footer}>
                    Smart Home v1.0.0
                </Text>

            </ScrollView>

        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },

    content: {
        padding: 20,
        gap: 20,
    },

    title: {
        fontSize: 28,
        fontWeight: '800',
        color: COLORS.text,
    },

    profile: {
        alignItems: 'center',
        paddingVertical: 20,
        gap: 12,
    },

    avatar: {
        width: 96,
        height: 96,
        borderRadius: 48,
        backgroundColor: '#DBEAFE',
        alignItems: 'center',
        justifyContent: 'center',
    },

    name: {
        fontSize: 24,
        fontWeight: '800',
        color: COLORS.text,
    },

    secondary: {
        fontSize: 13,
        color: COLORS.textSecondary,
    },

    role: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#DBEAFE',
        borderRadius: 20,
        paddingHorizontal: 14,
        paddingVertical: 8,
        gap: 6,
    },

    roleText: {
        fontSize: 12,
        fontWeight: '600',
        color: COLORS.primary,
    },

    card: {
        backgroundColor: COLORS.surface,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: 18,
        gap: 18,
    },

    row: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
    },

    divider: {
        height: 1,
        backgroundColor: COLORS.border,
    },

    value: {
        fontSize: 15,
        fontWeight: '500',
        color: COLORS.text,
    },

    footer: {
        textAlign: 'center',
        color: COLORS.textSecondary,
        fontSize: 12,
    },
});
