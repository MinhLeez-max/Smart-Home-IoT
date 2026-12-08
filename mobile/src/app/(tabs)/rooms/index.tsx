import { useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { LayoutGrid, Search, X } from 'lucide-react-native';
import RoomCard from '@/components/dashboard/RoomCard';
import EmptyState from '@/components/ui/EmptyState';
import ErrorMessage from '@/components/ui/ErrorMessage';
import FilterOptions from '@/components/ui/FilterOptions';
import PageHeader from '@/components/ui/PageHeader';
import AppButton from '@/components/ui/AppButton';
import { COLORS, PANEL, SCREEN_CONTENT } from '@/constants/theme';
import { useDashboard } from '@/hooks/useDashboard';

const FILTERS = [
    { value: 'all', label: 'Tất cả' },
    { value: 'online', label: 'Trực tuyến' },
    { value: 'offline', label: 'Ngoại tuyến' },
] as const;

const normalize = (value: string) => value.toLocaleLowerCase('vi-VN')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');

export default function RoomsScreen() {
    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState<typeof FILTERS[number]['value']>('all');
    const { data, loading, refreshing, error, refresh } = useDashboard();
    const rooms = data?.rooms ?? [];
    const online = rooms.filter(room => room.OnlineControllers > 0).length;
    const needle = normalize(search.trim());
    const results = rooms.filter(room => {
        const matches = normalize(room.RoomName).includes(needle) || normalize(room.RoomCode).includes(needle);
        const connected = room.OnlineControllers > 0;
        return matches && (filter === 'all' || (filter === 'online' ? connected : !connected));
    });

    return (
        <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
            <ScrollView contentContainerStyle={SCREEN_CONTENT} keyboardShouldPersistTaps="handled"
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={COLORS.primary} />}>
                <PageHeader title="Phòng" subtitle={data ? `${rooms.length} phòng · ${online} phòng trực tuyến` : undefined}
                    action={<View style={styles.headingIcon}><LayoutGrid size={22} color={COLORS.primaryDark} /></View>} />
                <View style={styles.filters}>
                    <View style={styles.search}>
                        <Search size={19} color={COLORS.textSecondary} />
                        <TextInput accessibilityLabel="Tìm phòng" placeholder="Tìm phòng" placeholderTextColor={COLORS.textLight}
                            style={styles.input} value={search} onChangeText={setSearch} autoCorrect={false} />
                        {!!search && <Pressable accessibilityRole="button" accessibilityLabel="Xóa tìm kiếm"
                            hitSlop={8} onPress={() => setSearch('')}><X size={18} color={COLORS.textSecondary} /></Pressable>}
                    </View>
                    <FilterOptions label="Kết nối" value={filter} options={FILTERS} onChange={setFilter} />
                </View>
                <ErrorMessage message={error} />
                {!!error && <AppButton title="Thử lại" variant="outline" onPress={refresh} />}
                {loading && !data && <ActivityIndicator color={COLORS.primary} />}
                {data && !results.length && <EmptyState title={rooms.length ? 'Không tìm thấy phòng phù hợp' : 'Chưa có phòng'}
                    description={rooms.length ? 'Thử đổi từ khóa hoặc bộ lọc kết nối.' : undefined} icon={LayoutGrid} />}
                {!!results.length && <View style={styles.list}>
                    <Text style={styles.resultCount}>{results.length} phòng</Text>
                    {results.map(room => <RoomCard key={room.RoomId} room={room}
                        onPress={() => router.push({ pathname: '/(tabs)/rooms/[id]', params: { id: String(room.RoomId) } })} />)}
                </View>}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: COLORS.background },
    headingIcon: { padding: 12, borderRadius: 15, backgroundColor: COLORS.primaryLight },
    filters: { ...PANEL, padding: 13, gap: 13 },
    search: { flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 12,
        backgroundColor: COLORS.background, paddingHorizontal: 11, minHeight: 46 },
    input: { flex: 1, minWidth: 0, minHeight: 46, color: COLORS.text, fontSize: 15 },
    list: { gap: 8 },
    resultCount: { color: COLORS.textSecondary, fontWeight: '700', fontSize: 12, marginBottom: 2 },
});
