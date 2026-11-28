
import {
    useState,
    useMemo,
} from 'react';

import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TextInput,
    TouchableOpacity,
    ActivityIndicator,
    RefreshControl,
} from 'react-native';

import {
    SafeAreaView,
} from 'react-native-safe-area-context';

import { router } from 'expo-router';

import { Search } from 'lucide-react-native';

import { COLORS } from '@/constants/theme';

import { useDashboard } from '@/hooks/useDashboard';

import RoomCard from '@/components/dashboard/RoomCard';
import ErrorMessage from '@/components/ui/ErrorMessage';

type Filter = 'all' | 'online' | 'offline';

export default function RoomsScreen() {

    const [search, setSearch] = useState('');

    const [filter, setFilter] =
        useState<Filter>('all');

    const {
        data,
        loading,
        refreshing,
        error,
        refresh,
    } = useDashboard();

    const rooms = data?.rooms ?? [];

    const filteredRooms = useMemo(() => {

        const keyword = search.trim().toLowerCase();

        return rooms.filter(room => {

            const matchesSearch =
                room.RoomName.toLowerCase()
                    .includes(keyword)
                || room.RoomCode.toLowerCase()
                    .includes(keyword);

            const online =
                room.OnlineControllers > 0;

            const matchesFilter =
                filter === 'all'
                || (filter === 'online' && online)
                || (filter === 'offline' && !online);

            return matchesSearch && matchesFilter;
        });

    }, [rooms, search, filter]);

    const filters: {
        value: Filter;
        label: string;
    }[] = [
        { value: 'all', label: 'Tất cả' },
        { value: 'online', label: 'Online' },
        { value: 'offline', label: 'Offline' },
    ];

    return (
        <SafeAreaView
            style={styles.container}
            edges={['top', 'left', 'right']}
        >

            <ScrollView
                contentContainerStyle={styles.content}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={refresh}
                    />
                }
                keyboardShouldPersistTaps="handled"
            >

                <Text style={styles.title}>
                    Quản lý phòng
                </Text>

                <Text style={styles.subtitle}>
                    Theo dõi và quản lý ngôi nhà của bạn
                </Text>

                <View style={styles.searchBox}>

                    <Search
                        size={20}
                        color={COLORS.textSecondary}
                    />

                    <TextInput
                        style={styles.input}
                        placeholder="Tìm kiếm phòng..."
                        placeholderTextColor={
                            COLORS.textSecondary
                        }
                        value={search}
                        onChangeText={setSearch}
                    />

                </View>

                <View style={styles.filters}>

                    {filters.map(item => (

                        <TouchableOpacity
                            key={item.value}
                            onPress={() =>
                                setFilter(item.value)
                            }
                            style={[
                                styles.filterButton,
                                filter === item.value
                                    && styles.activeFilter,
                            ]}
                        >

                            <Text
                                style={[
                                    styles.filterText,
                                    filter === item.value
                                        && styles.activeFilterText,
                                ]}
                            >
                                {item.label}
                            </Text>

                        </TouchableOpacity>

                    ))}

                </View>

                <ErrorMessage message={error} />

                <Text style={styles.count}>
                    {filteredRooms.length} phòng
                </Text>

                {loading && !data ? (

                    <ActivityIndicator
                        size="large"
                        color={COLORS.primary}
                    />

                ) : (

                    filteredRooms.map(room => (

                        <RoomCard
                            key={room.RoomId}
                            room={room}
                            onPress={() =>
                                router.push({
                                    pathname:
                                        '/(tabs)/rooms/[id]',
                                    params: {
                                        id: String(room.RoomId),
                                    },
                                })
                            }
                        />

                    ))

                )}

                {!loading && !filteredRooms.length && (

                    <Text style={styles.empty}>
                        Không tìm thấy phòng phù hợp.
                    </Text>

                )}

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
        paddingBottom: 30,
        gap: 16,
    },

    title: {
        fontSize: 28,
        fontWeight: '800',
        color: COLORS.text,
    },

    subtitle: {
        fontSize: 14,
        color: COLORS.textSecondary,
        marginTop: -8,
    },

    searchBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 14,
        paddingHorizontal: 14,
        gap: 10,
    },

    input: {
        flex: 1,
        paddingVertical: 15,
        color: COLORS.text,
        fontSize: 14,
    },

    filters: {
        flexDirection: 'row',
        gap: 10,
    },

    filterButton: {
        flex: 1,
        paddingVertical: 11,
        borderRadius: 12,
        alignItems: 'center',
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
    },

    activeFilter: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
    },

    filterText: {
        fontSize: 13,
        fontWeight: '600',
        color: COLORS.textSecondary,
    },

    activeFilterText: {
        color: '#FFFFFF',
    },

    count: {
        fontSize: 13,
        color: COLORS.textSecondary,
    },

    empty: {
        textAlign: 'center',
        color: COLORS.textSecondary,
        paddingVertical: 30,
    },
});
