import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BellRing, Check, CircleCheck, Clock3, History, House, Shield } from 'lucide-react-native';
import AppButton from '@/components/ui/AppButton';
import ErrorMessage from '@/components/ui/ErrorMessage';
import FilterOptions from '@/components/ui/FilterOptions';
import { ROOM_CONFIG } from '@/constants/rooms';
import { COLORS, SCREEN_CONTENT } from '@/constants/theme';
import { TIME_RANGES } from '@/constants/timeRanges';
import { useScreenQuery } from '@/hooks/useScreenQuery';
import { alertService } from '@/services/alert.service';
import { historyService } from '@/services/history.service';
import { roomService } from '@/services/room.service';
import { AccessEventType, RoomCode, TimeRange } from '@/types/smarthome.types';
import { getErrorMessage } from '@/utils/error';

const SECTIONS = [
    { value: 'alerts', label: 'Cảnh báo', icon: BellRing },
    { value: 'devices', label: 'Thiết bị', icon: History },
    { value: 'access', label: 'Ra vào', icon: Shield },
] as const;
type Section = typeof SECTIONS[number]['value'];

const FILTERS = [
    { value: 'all', label: 'Tất cả' },
    { value: 'unread', label: 'Chưa đọc' },
    { value: 'active', label: 'Đang diễn ra' },
] as const;
type Filter = typeof FILTERS[number]['value'];

const ACCESS_LABELS: Record<AccessEventType, string> = {
    DOOR_LOCKED: 'Đã khóa cửa', DOOR_UNLOCKED: 'Đã mở khóa cửa',
    ACCESS_DENIED: 'Từ chối truy cập', ARMED: 'Bật bảo vệ', DISARMED: 'Tắt bảo vệ',
};

function sourceLabel(source: string | null) {
    switch (source?.toUpperCase()) {
        case 'KEYPAD': return 'Bàn phím';
        case 'MQTT': return 'Điều khiển từ xa';
        case 'AUTO': return 'Tự động';
        case 'SECURITY': return 'Hệ thống an ninh';
        default: return 'Thiết bị';
    }
}

function stateLabel(code: string, value: boolean) {
    switch (code) {
        case 'lock': return value ? 'Đã khóa' : 'Đã mở khóa';
        case 'curtain': return value ? 'Đã mở' : 'Đã đóng';
        case 'armed': return value ? 'Đã bật bảo vệ' : 'Đã tắt bảo vệ';
        default: return value ? 'Đã bật' : 'Đã tắt';
    }
}

interface Entry {
    id: string | number;
    title: string;
    roomName: string;
    roomCode?: RoomCode;
    badge: string;
    date: string;
    message?: string;
    unread?: boolean;
    emphasis?: 'danger' | 'warning';
}

function EntryCard({ entry, saving, markRead }: {
    entry: Entry;
    saving: boolean;
    markRead: (id: Entry['id']) => void;
}) {
    const room = entry.roomCode ? ROOM_CONFIG[entry.roomCode] : undefined;
    const Icon = room?.icon ?? House;
    const badgeStyle = entry.emphasis === 'danger' ? styles.badgeDanger
        : entry.emphasis === 'warning' ? styles.badgeWarning : styles.badgeNeutral;
    const badgeTextStyle = entry.emphasis === 'danger' ? styles.badgeDangerText
        : entry.emphasis === 'warning' ? styles.badgeWarningText : styles.badgeNeutralText;

    return (
        <View style={[styles.card, entry.unread && styles.unread]}>
            <View style={styles.cardHeader}>
                <View style={[styles.roomIcon, { backgroundColor: room?.background ?? '#E2E8F0' }]}>
                    <Icon size={21} color={room?.color ?? COLORS.textSecondary} />
                </View>
                <View style={styles.cardHeading}>
                    <Text style={styles.roomName}>{entry.roomName}</Text>
                    <Text style={styles.heading}>{entry.title}</Text>
                </View>
                {entry.unread && <View style={styles.unreadDot} accessibilityLabel="Chưa đọc" />}
            </View>
            {!!entry.message && <Text style={styles.message}>{entry.message}</Text>}
            <View style={styles.cardFooter}>
                <View style={[styles.badge, badgeStyle]}>
                    <Text style={[styles.badgeText, badgeTextStyle]}>{entry.badge}</Text>
                </View>
                <View style={styles.timestamp}>
                    <Clock3 size={13} color={COLORS.textSecondary} />
                    <Text style={styles.secondary}>{new Date(entry.date).toLocaleString('vi-VN', {
                        day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
                    })}</Text>
                </View>
            </View>
            {entry.unread && <Pressable
                accessibilityRole="button"
                disabled={saving}
                onPress={() => markRead(entry.id)}
                style={({ pressed }) => [styles.readButton, (pressed || saving) && styles.dimmed]}
            >
                <Check size={16} color={COLORS.primaryDark} />
                <Text style={styles.readLabel}>Đánh dấu đã đọc</Text>
            </Pressable>}
        </View>
    );
}

export default function AlertsScreen() {
    const [section, setSection] = useState<Section>('alerts');
    const [filter, setFilter] = useState<Filter>('all');
    const [range, setRange] = useState<TimeRange>('24h');
    const [roomId, setRoomId] = useState(0);
    const [page, setPage] = useState(1);
    const [saving, setSaving] = useState(false);
    const [actionError, setActionError] = useState<string>();
    const rooms = useScreenQuery(roomService.getRooms);
    const loadEntries = useCallback(async () => {
        if (section === 'alerts') {
            const [response, totals] = await Promise.all([
                alertService.getAlerts({
                    page, roomId: roomId || undefined,
                    isRead: filter === 'unread' ? false : undefined,
                    isActive: filter === 'active' ? true : undefined,
                }),
                alertService.getSummary(),
            ]);
            return {
                pagination: response.pagination, totals: totals.summary,
                entries: response.data.map((item): Entry => ({
                    id: item.AlertId, title: item.AlertTitle ?? 'Cảnh báo thiết bị',
                    roomName: item.RoomName, roomCode: item.RoomCode, date: item.CreatedAt,
                    badge: !item.IsActive ? 'Đã kết thúc' : item.Severity === 'DANGER' ? 'Nguy hiểm' : 'Đang diễn ra',
                    message: item.Message, unread: !item.IsRead,
                    emphasis: !item.IsActive ? undefined : item.Severity === 'DANGER' ? 'danger' : 'warning',
                })),
            };
        }
        if (section === 'devices') {
            const response = await historyService.getDeviceHistory({ range, page, roomId: roomId || undefined });
            return { pagination: response.pagination, entries: response.data.map((item): Entry => ({
                id: item.LogId, title: item.DeviceName, roomName: item.RoomName, roomCode: item.RoomCode,
                date: item.CreatedAt, badge: stateLabel(item.DeviceCode, item.NewState),
                message: item.FullName ?? sourceLabel(item.Source),
            })) };
        }
        const response = await historyService.getAccessHistory({ range, page });
        return { pagination: response.pagination, entries: response.data.map((item): Entry => ({
            id: item.LogId, title: ACCESS_LABELS[item.EventType] ?? 'Sự kiện an ninh',
            roomName: item.RoomName, roomCode: 'security', date: item.CreatedAt,
            badge: item.EventType === 'ACCESS_DENIED' ? 'Cần kiểm tra' : 'Sự kiện ra vào',
            emphasis: item.EventType === 'ACCESS_DENIED' ? 'warning' : undefined,
            message: item.FullName ?? sourceLabel(item.Source),
        })) };
    }, [filter, page, range, roomId, section]);
    const { data, error, loading, reload } = useScreenQuery(loadEntries, section === 'alerts' ? 5000 : undefined);
    const pageCount = Math.max(1, data?.pagination.totalPages ?? 1);
    const totals = data?.totals;

    const markRead = async (id?: string | number) => {
        setSaving(true);
        setActionError(undefined);
        try {
            if (id === undefined) await alertService.markAllAsRead();
            else await alertService.markAsRead(id);
            if (filter === 'unread') setPage(1);
            reload();
        } catch (error) {
            setActionError(getErrorMessage(error));
        } finally {
            setSaving(false);
        }
    };

    return (
        <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
            <ScrollView contentContainerStyle={styles.content}
                refreshControl={<RefreshControl refreshing={loading} onRefresh={reload} />}>
                <View style={styles.hero}>
                    <View style={styles.heroHeader}>
                        <View style={styles.heroIcon}><BellRing size={22} color="#C2E8D5" /></View>
                        <Text style={styles.title}>Cảnh báo và lịch sử</Text>
                    </View>
                    {section === 'alerts' && (
                        <View style={styles.metrics}>
                            <View style={styles.metric}>
                                <Text style={styles.metricValue}>{totals?.ActiveAlerts ?? '—'}</Text>
                                <Text style={styles.metricLabel}>Đang diễn ra</Text>
                            </View>
                            <View style={styles.metric}>
                                <Text style={styles.metricValue}>{totals?.UnreadAlerts ?? '—'}</Text>
                                <Text style={styles.metricLabel}>Chưa đọc</Text>
                            </View>
                        </View>
                    )}
                </View>

                <View style={styles.tabs}>
                    {SECTIONS.map(tab => {
                        const selected = section === tab.value;
                        return (
                            <Pressable key={tab.value} accessibilityRole="button" accessibilityState={{ selected }}
                                onPress={() => { setSection(tab.value); setPage(1); setActionError(undefined); }}
                                style={[styles.tab, selected && styles.tabSelected]}>
                                <tab.icon size={17} color={selected ? COLORS.primaryDark : COLORS.textSecondary} />
                                <Text style={[styles.tabLabel, selected && styles.tabSelectedLabel]}>{tab.label}</Text>
                            </Pressable>
                        );
                    })}
                </View>
                <View style={styles.filters}>
                    {section === 'alerts' ? <FilterOptions label="Trạng thái" value={filter} options={FILTERS}
                        onChange={value => { setFilter(value); setPage(1); }} />
                        : <FilterOptions label="Khoảng thời gian" value={range} options={TIME_RANGES}
                            onChange={value => { setRange(value); setPage(1); }} />}
                    {section !== 'access' && !!rooms.data?.length && <FilterOptions label="Phòng" value={roomId}
                        options={[{ value: 0, label: 'Tất cả phòng' },
                            ...rooms.data.map(room => ({ value: room.RoomId, label: room.RoomName }))]}
                        onChange={value => { setRoomId(value); setPage(1); }} />}
                </View>
                <ErrorMessage message={actionError ?? error ?? (section !== 'access' ? rooms.error : undefined)} />
                {!!(error || (section !== 'access' && rooms.error)) && <AppButton title="Thử lại" variant="outline"
                    onPress={() => { reload(); rooms.reload(); }} />}
                {section === 'alerts' && Number(totals?.UnreadAlerts ?? 0) > 0 && (
                    <View style={styles.listActions}>
                        <Text style={styles.listHeading}>Cảnh báo gần đây</Text>
                        <Pressable accessibilityRole="button" disabled={saving} onPress={() => { void markRead(); }}
                            style={saving && styles.dimmed}>
                            <Text style={styles.readLabel}>Đánh dấu tất cả đã đọc</Text>
                        </Pressable>
                    </View>
                )}
                {loading && <ActivityIndicator color={COLORS.primary} />}
                {data?.entries.length === 0 && <View style={styles.empty}>
                    <CircleCheck size={32} color={COLORS.success} />
                    <Text style={styles.heading}>Chưa có bản ghi phù hợp.</Text>
                </View>}
                {!!data?.entries.length && <View style={styles.entries}>
                    {data.entries.map(entry => (
                        <EntryCard key={entry.id} entry={entry} saving={saving} markRead={id => { void markRead(id); }} />
                    ))}
                </View>}
                {!!data && (page > 1 || pageCount > 1) && <View style={styles.pagination}>
                    <AppButton title="Trước" variant="outline" disabled={page <= 1} onPress={() => setPage(page - 1)} />
                    <Text style={styles.secondary}>Trang {page} / {pageCount}</Text>
                    <AppButton title="Sau" variant="outline" disabled={page >= pageCount} onPress={() => setPage(page + 1)} />
                </View>}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: COLORS.background },
    content: { ...SCREEN_CONTENT, gap: 14 },
    hero: { padding: 18, gap: 16, borderRadius: 22, backgroundColor: COLORS.deep },
    heroHeader: { flexDirection: 'row', alignItems: 'center', gap: 11 },
    heroIcon: { width: 43, height: 43, borderRadius: 14, backgroundColor: '#244B3F', alignItems: 'center', justifyContent: 'center' },
    title: { flex: 1, fontSize: 23, fontWeight: '800', color: COLORS.white },
    metrics: { flexDirection: 'row', gap: 10 },
    metric: { flex: 1, paddingHorizontal: 13, paddingVertical: 11, borderRadius: 13, backgroundColor: '#244B3F' },
    metricValue: { fontSize: 23, fontWeight: '800', color: COLORS.white, fontVariant: ['tabular-nums'] },
    metricLabel: { fontSize: 12, color: '#D1E6DA', marginTop: 2, fontWeight: '600' },
    tabs: { flexDirection: 'row', borderRadius: 15, backgroundColor: '#E5EEE8', padding: 4, gap: 4 },
    tab: { flex: 1, minHeight: 43, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, borderRadius: 11 },
    tabSelected: { backgroundColor: COLORS.surface },
    tabLabel: { fontSize: 13, color: COLORS.textSecondary, fontWeight: '700' },
    tabSelectedLabel: { color: COLORS.primaryDark },
    filters: { gap: 12, padding: 13, borderRadius: 16, backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border },
    listActions: { flexDirection: 'row', justifyContent: 'space-between', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginTop: 2 },
    listHeading: { fontSize: 15, fontWeight: '800', color: COLORS.text },
    entries: { gap: 10 },
    card: { padding: 14, gap: 10, borderRadius: 16, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surface },
    unread: { borderColor: '#ABD2C1' },
    cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 11 },
    cardHeading: { flex: 1, gap: 3 },
    heading: { fontSize: 16, fontWeight: '800', color: COLORS.text },
    roomName: { color: COLORS.textSecondary, fontSize: 12, fontWeight: '700' },
    roomIcon: { width: 42, height: 42, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
    unreadDot: { width: 8, height: 8, backgroundColor: COLORS.primary, borderRadius: 4 },
    secondary: { fontSize: 12, color: COLORS.textSecondary },
    message: { color: '#38534A', fontSize: 14, lineHeight: 20 },
    cardFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 },
    timestamp: { flexDirection: 'row', alignItems: 'center', gap: 5 },
    badge: { borderRadius: 9, paddingVertical: 5, paddingHorizontal: 8 },
    badgeText: { fontSize: 11, fontWeight: '800' },
    badgeDanger: { backgroundColor: COLORS.dangerLight },
    badgeDangerText: { color: '#991B1B' },
    badgeWarning: { backgroundColor: COLORS.warningLight },
    badgeWarningText: { color: '#92400E' },
    badgeNeutral: { backgroundColor: '#E5EEE8' },
    badgeNeutralText: { color: '#3B554D' },
    readButton: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 36 },
    readLabel: { color: COLORS.primaryDark, fontSize: 13, fontWeight: '700' },
    dimmed: { opacity: 0.55 },
    empty: { alignItems: 'center', gap: 10, padding: 24, borderRadius: 16, backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border },
    pagination: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
});
