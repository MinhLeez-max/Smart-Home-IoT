import { useCallback, useState } from 'react';
import { ActivityIndicator, StyleSheet, Switch, Text, View } from 'react-native';
import AppButton from '@/components/ui/AppButton';
import ErrorMessage from '@/components/ui/ErrorMessage';
import FilterOptions from '@/components/ui/FilterOptions';
import { COLORS, PANEL } from '@/constants/theme';
import { useScreenQuery } from '@/hooks/useScreenQuery';
import { notificationService, supportsRemoteNotifications } from '@/services/notifications.service';
import { useAuthStore } from '@/stores/auth.store';
import { useSensorNotificationStore } from '@/stores/preferences.store';
import { getErrorMessage } from '@/utils/error';

const SECTIONS = [
    { value: 'sensors', label: 'Cảm biến' },
    { value: 'devices', label: 'Thiết bị' },
] as const;
type Section = typeof SECTIONS[number]['value'];

export default function NotificationSettings({ userId }: { userId: number }) {
    const [section, setSection] = useState<Section>('sensors');
    const [roomId, setRoomId] = useState(0);
    const loadSensors = useCallback(async () => {
        const data = await notificationService.getSensors();
        if (useAuthStore.getState().user?.UserId === userId) {
            useSensorNotificationStore.getState().setSensorFlags(data);
        }
        return data;
    }, [userId]);
    const sensors = useScreenQuery(loadSensors);
    const devices = useScreenQuery(notificationService.getDevices);
    const loadPhone = useCallback(() => notificationService.isEnabled(userId), [userId]);
    const phone = useScreenQuery(loadPhone);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string>();

    const current = section === 'sensors' ? sensors : devices;
    const entries = current.data?.map(item => ({
        id: 'SensorId' in item ? item.SensorId : item.DeviceId,
        name: 'SensorName' in item ? item.SensorName : item.DeviceName,
        roomId: item.RoomId,
        roomName: item.RoomName,
        enabled: item.Enabled,
    }));
    const rooms = new Map(entries?.map(item => [item.roomId, item.roomName]));
    const visible = entries?.filter(item => roomId === 0 || item.roomId === roomId);
    const setEnabled = section === 'sensors' ? notificationService.setSensor : notificationService.setDevice;

    const save = async (action: () => Promise<unknown>, reload: () => void) => {
        setSaving(true);
        setError(undefined);
        try {
            await action();
            reload();
        } catch (error) {
            setError(getErrorMessage(error));
        } finally {
            setSaving(false);
        }
    };

    const togglePhone = () => {
        const isCurrentUser = () => {
            const auth = useAuthStore.getState();
            return auth.isAuthenticated && !auth.isLoading && auth.user?.UserId === userId;
        };
        void save(
            () => phone.data ? notificationService.unregisterDevice(userId) : notificationService.registerDevice(userId, isCurrentUser),
            phone.reload
        );
    };

    return (
        <View style={styles.card}>
            <Text style={styles.title}>Cài đặt thông báo</Text>
            {supportsRemoteNotifications ? <AppButton variant="outline" disabled={saving || phone.loading}
                title={phone.data ? 'Tắt push trên điện thoại này' : 'Bật push trên điện thoại này'}
                onPress={togglePhone} /> : <Text style={styles.secondary}>Dùng bản development build để nhận push trên điện thoại.</Text>}
            <FilterOptions label="Loại thông báo" value={section} options={SECTIONS}
                onChange={value => { setSection(value); setRoomId(0); setError(undefined); }} />
            <Text style={styles.secondary}>
                {section === 'sensors'
                    ? 'Thông báo khi cảm biến phát cảnh báo, ví dụ khí gas hoặc chuyển động ở cửa.'
                    : 'Thông báo khi ESP32 xác nhận thiết bị đã đổi trạng thái, ví dụ đèn bật hoặc cửa mở khóa.'}
            </Text>
            {rooms.size > 0 && <FilterOptions label="Phòng" value={roomId} onChange={setRoomId}
                options={[{ value: 0, label: 'Tất cả' }, ...Array.from(rooms, ([value, label]) => ({ value, label }))]} />}
            <ErrorMessage message={error ?? current.error ?? phone.error} />
            {(current.error || phone.error) && <AppButton title="Thử lại" variant="outline"
                onPress={() => { current.reload(); phone.reload(); }} />}
            {current.loading && <ActivityIndicator color={COLORS.primary} />}
            {visible?.length === 0 && <Text style={styles.secondary}>Chưa có mục nào trong phòng này.</Text>}
            {visible?.map(item => (
                <View key={`${section}-${item.id}`} style={styles.row}>
                    <View style={styles.label}>
                        <Text style={styles.name}>{item.name}</Text>
                        <Text style={styles.secondary}>{item.roomName}</Text>
                    </View>
                    <Switch
                        accessibilityLabel={`Thông báo ${item.name} · ${item.roomName}`}
                        value={item.enabled}
                        disabled={saving}
                        onValueChange={enabled => {
                            void save(() => setEnabled(item.id, enabled), current.reload);
                        }}
                    />
                </View>
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    card: { ...PANEL, padding: 16, gap: 14 },
    title: { fontSize: 17, fontWeight: '700', color: COLORS.text },
    name: { fontSize: 15, fontWeight: '600', color: COLORS.text },
    secondary: { fontSize: 13, color: COLORS.textSecondary },
    row: { paddingVertical: 7, minHeight: 55, borderTopWidth: 1, borderColor: COLORS.border, flexDirection: 'row', alignItems: 'center', gap: 12 },
    label: { flex: 1, gap: 4 },
});
