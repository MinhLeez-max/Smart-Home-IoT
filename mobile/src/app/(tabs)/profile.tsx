import { useState } from 'react';
import { Alert, Platform, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { User } from 'lucide-react-native';
import AppButton from '@/components/ui/AppButton';
import AppInput from '@/components/ui/AppInput';
import ErrorMessage from '@/components/ui/ErrorMessage';
import ConnectionBadge from '@/components/realtime/ConnectionBadge';
import NotificationSettings from '@/components/realtime/NotificationSettings';
import { CONFIG } from '@/constants/config';
import { COLORS, PANEL, SCREEN_CONTENT } from '@/constants/theme';
import PageHeader from '@/components/ui/PageHeader';
import { authService } from '@/services/auth.service';
import { useAuthStore } from '@/stores/auth.store';
import { usePreferencesStore } from '@/stores/preferences.store';
import { getErrorMessage } from '@/utils/error';
import { validateConfirmPassword, validateFullName, validatePassword, validatePhone } from '@/utils/validation';

type Section = 'profile' | 'password';

export default function ProfileScreen() {
    const user = useAuthStore(state => state.user);
    const logout = useAuthStore(state => state.logout);
    const isLoading = useAuthStore(state => state.isLoading);
    const showRealtimeAlerts = usePreferencesStore(state => state.showRealtimeAlerts);
    const setShowRealtimeAlerts = usePreferencesStore(state => state.setShowRealtimeAlerts);
    const [section, setSection] = useState<Section>();
    const [fullName, setFullName] = useState('');
    const [phone, setPhone] = useState('');
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmation, setConfirmation] = useState('');
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState<string>();
    const [error, setError] = useState<string>();

    const open = (next?: Section) => {
        setSection(next);
        setFullName(user?.FullName ?? '');
        setPhone(user?.Phone ?? '');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmation('');
        setError(undefined);
        setMessage(undefined);
    };

    const save = async () => {
        const validation = section === 'profile'
            ? validateFullName(fullName) ?? validatePhone(phone)
            : (!currentPassword ? 'Vui lòng nhập mật khẩu hiện tại' : undefined)
                ?? validatePassword(newPassword)
                ?? validateConfirmPassword(newPassword, confirmation);
        if (validation) {
            setError(validation);
            return;
        }

        setSaving(true);
        setError(undefined);
        try {
            if (section === 'profile') {
                const updated = await authService.updateProfile({ fullName: fullName.trim(), phone: phone.trim() || null });
                const session = useAuthStore.getState();
                if (session.user?.UserId === updated.UserId) useAuthStore.setState({ user: updated });
                open();
                setMessage('Đã cập nhật hồ sơ.');
            } else {
                await authService.changePassword({ currentPassword, newPassword });
                open();
                setMessage('Đã đổi mật khẩu.');
            }
        } catch (error) {
            setError(getErrorMessage(error));
        } finally {
            setSaving(false);
        }
    };

    const confirmLogout = () => {
        if (Platform.OS === 'web') {
            if (window.confirm('Bạn có muốn đăng xuất?')) void logout();
            return;
        }
        Alert.alert('Đăng xuất', 'Bạn có muốn đăng xuất?', [
            { text: 'Hủy', style: 'cancel' },
            { text: 'Đăng xuất', style: 'destructive', onPress: () => { void logout(); } },
        ]);
    };

    const formActions = <>
        <ErrorMessage message={error} />
        <AppButton title={section === 'profile' ? 'Lưu hồ sơ' : 'Lưu mật khẩu'} loading={saving}
            onPress={() => { void save(); }} />
        <AppButton title="Hủy" variant="outline" disabled={saving} onPress={() => open()} />
    </>;

    return (
        <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
            <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
                <PageHeader title="Tài khoản" />
                <View style={styles.profile}>
                    <View style={styles.avatar}><User size={38} color={COLORS.primary} /></View>
                    <View style={styles.identity}>
                        <Text style={styles.name}>{user?.FullName}</Text>
                        <Text style={styles.email}>{user?.Email}</Text>
                        <Text style={styles.role}>{user?.RoleName === 'ADMIN' ? 'Quản trị viên' : 'Thành viên'}</Text>
                    </View>
                </View>
                <View style={styles.card}>
                    <Text style={styles.heading}>Hồ sơ</Text>
                    <Text style={styles.secondary}>Số điện thoại</Text>
                    <Text style={styles.value}>{user?.Phone || 'Chưa cập nhật'}</Text>
                    {section !== 'profile' && <AppButton title="Chỉnh sửa hồ sơ" variant="outline" disabled={saving}
                        onPress={() => open('profile')} />}
                    {section === 'profile' && <>
                        <AppInput label="Họ và tên" value={fullName} onChangeText={setFullName} editable={!saving} maxLength={100} />
                        <AppInput label="Số điện thoại" value={phone} onChangeText={setPhone} editable={!saving}
                            keyboardType="phone-pad" maxLength={20} />
                        {formActions}
                    </>}
                </View>
                <View style={styles.card}>
                    <Text style={styles.heading}>Bảo mật</Text>
                    {section !== 'password' ? <AppButton title="Đổi mật khẩu" variant="outline" disabled={saving}
                        onPress={() => open('password')} /> : <>
                        <AppInput label="Mật khẩu hiện tại" value={currentPassword} onChangeText={setCurrentPassword}
                            editable={!saving} autoCapitalize="none" autoComplete="current-password" password />
                        <AppInput label="Mật khẩu mới" value={newPassword} onChangeText={setNewPassword}
                            editable={!saving} autoCapitalize="none" autoComplete="new-password" password />
                        <AppInput label="Xác nhận mật khẩu mới" value={confirmation} onChangeText={setConfirmation}
                            editable={!saving} autoCapitalize="none" password />
                        {formActions}
                    </>}
                </View>
                {!!message && <Text style={styles.success} accessibilityLiveRegion="polite">{message}</Text>}
                <View style={styles.card}>
                    <Text style={styles.heading}>Kết nối</Text>
                    <ConnectionBadge />
                    <View style={styles.setting}>
                        <Text style={styles.value}>Hiện cảnh báo realtime</Text>
                        <Switch accessibilityLabel="Hiện cảnh báo realtime" value={showRealtimeAlerts}
                            onValueChange={setShowRealtimeAlerts} />
                    </View>
                    <Text style={styles.secondary}>{CONFIG.APP_NAME} v{CONFIG.APP_VERSION}</Text>
                </View>
                {user && <NotificationSettings key={user.UserId} userId={user.UserId} />}
                <AppButton title="Đăng xuất" variant="danger" loading={isLoading} disabled={saving} onPress={confirmLogout} />
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: COLORS.background },
    content: SCREEN_CONTENT,
    heading: { fontSize: 17, fontWeight: '700', color: COLORS.text },
    name: { fontSize: 22, fontWeight: '800', color: COLORS.white },
    secondary: { fontSize: 13, color: COLORS.textSecondary },
    value: { fontSize: 16, color: COLORS.text },
    profile: { flexDirection: 'row', alignItems: 'center', padding: 17, gap: 14, borderRadius: 22, backgroundColor: COLORS.deep },
    identity: { flex: 1, gap: 6 },
    email: { color: COLORS.deepMuted, fontSize: 13 },
    role: { alignSelf: 'flex-start', color: '#D5F1E4', backgroundColor: '#275144', paddingHorizontal: 9, paddingVertical: 5, borderRadius: 10, fontSize: 11, fontWeight: '700' },
    avatar: { height: 59, width: 59, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.primaryLight },
    card: { ...PANEL, padding: 16, gap: 12 },
    setting: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
    success: { color: COLORS.success, fontWeight: '700' },
});
