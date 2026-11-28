
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    ActivityIndicator,
    RefreshControl,
} from 'react-native';

import {
    SafeAreaView,
} from 'react-native-safe-area-context';

import {
    router,
    useLocalSearchParams,
} from 'expo-router';

import {
    ArrowLeft,
    House,
    Activity,
    Power,
} from 'lucide-react-native';

import { COLORS } from '@/constants/theme';
import { ROOM_CONFIG } from '@/constants/rooms';

import { useRoomControl } from '@/hooks/useRoomControl';

import LivingRoom from '@/components/rooms/LivingRoom';
import Bedroom from '@/components/rooms/Bedroom';
import Kitchen from '@/components/rooms/Kitchen';
import Security from '@/components/rooms/Security';
import Garden from '@/components/rooms/Garden';
import ErrorMessage from '@/components/ui/ErrorMessage';

export default function RoomDetailScreen() {

    const { id } =
        useLocalSearchParams<{ id: string }>();

    const roomId = Number(id);

    const {
        room,
        loading,
        refreshing,
        error,
        refresh,
    } = useRoomControl(roomId);

    const config = room
        ? ROOM_CONFIG[room.RoomCode]
        : undefined;

    const Icon = config?.icon ?? House;

    const online = room?.controllers.some(
        controller => controller.IsOnline
    ) ?? false;

    return (
        <SafeAreaView
            style={styles.container}
            edges={['top', 'left', 'right']}
        >

            <ScrollView
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={refresh}
                    />
                }
            >

                <View style={styles.header}>

                    <TouchableOpacity
                        onPress={() => {
                            if (router.canGoBack()) {
                                router.back();
                            } else {
                                router.replace('/(tabs)/rooms');
                            }
                        }}
                    >
                        <ArrowLeft
                            size={25}
                            color={COLORS.primary}
                        />
                    </TouchableOpacity>

                    <Text style={styles.headerTitle}>
                        {room?.RoomName ?? 'Chi tiết phòng'}
                    </Text>

                    <Text style={{
                        fontSize: 12,
                        fontWeight: '600',
                        color: online
                            ? COLORS.success
                            : COLORS.danger,
                    }}>
                        {room
                            ? online
                                ? '● Online'
                                : '● Offline'
                            : ''}
                    </Text>

                </View>

                <ErrorMessage message={error} />

                {loading && !room ? (

                    <ActivityIndicator
                        size="large"
                        color={COLORS.primary}
                    />

                ) : room && (

                    <>

                        <View style={[
                            styles.banner,
                            {
                                backgroundColor:
                                    config?.color
                                    ?? COLORS.primary,
                            },
                        ]}>

                            <Icon
                                size={40}
                                color="#FFFFFF"
                            />

                            <Text style={styles.bannerTitle}>
                                {room.RoomName}
                            </Text>

                            <Text style={styles.bannerText}>
                                {config?.description}
                            </Text>

                            <Text style={styles.bannerText}>
                                {room.controllers
                                    .map(item =>
                                        item.ControllerCode
                                    )
                                    .join(', ')}
                            </Text>

                        </View>

                        {room.RoomCode === 'livingroom' ? (

    <LivingRoom
        key={roomId}
        roomId={roomId}
    />

) : room.RoomCode === 'bedroom' ? (

    <Bedroom
        key={roomId}
        roomId={roomId}
    />

) : room.RoomCode === 'kitchen' ? (

    <Kitchen
        key={roomId}
        roomId={roomId}
    />

) : room.RoomCode === 'security' ? (

    <Security
        key={roomId}
        roomId={roomId}
    />

) : room.RoomCode === 'garden' ? (

    <Garden
        key={roomId}
        roomId={roomId}
    />

) : (

                            <>

                                <Text style={styles.heading}>
                                    Cảm biến
                                </Text>

                                {room.sensors.map(sensor => (

                                    <View
                                        key={sensor.SensorId}
                                        style={styles.card}
                                    >

                                        <Activity
                                            size={23}
                                            color={COLORS.primary}
                                        />

                                        <View style={styles.info}>

                                            <Text style={styles.name}>
                                                {sensor.SensorName}
                                            </Text>

                                            <Text style={styles.secondary}>
                                                {sensor.IsOnline
                                                    ? 'Dữ liệu đã lưu gần nhất'
                                                    : 'Ngoại tuyến'}
                                            </Text>

                                        </View>

                                        <Text style={styles.value}>
                                            {sensor.SensorValue == null
                                                ? '--'
                                                : `${Number(sensor.SensorValue.toFixed(1))} ${sensor.Unit ?? ''}`}
                                        </Text>

                                    </View>

                                ))}

                                <Text style={styles.heading}>
                                    Thiết bị
                                </Text>

                                {room.devices.map(device => {

                                    const state = device.StateValue;

                                    const label = !device.IsOnline
                                        ? 'Ngoại tuyến'
                                        : state === null
                                        ? 'Chưa xác định'
                                        : device.DeviceCode === 'lock'
                                        ? state ? 'Đã khóa' : 'Đã mở khóa'
                                        : device.DeviceCode === 'curtain'
                                        ? state ? 'Mở' : 'Đóng'
                                        : state ? 'Bật' : 'Tắt';

                                    return (
                                        <View
                                            key={device.DeviceId}
                                            style={styles.card}
                                        >

                                            <Power
                                                size={23}
                                                color={COLORS.primary}
                                            />

                                            <View style={styles.info}>

                                                <Text style={styles.name}>
                                                    {device.DeviceName}
                                                </Text>

                                                <Text style={styles.secondary}>
                                                    {device.IsControllable
                                                        ? 'Có thể điều khiển'
                                                        : 'Chỉ giám sát'}
                                                </Text>

                                            </View>

                                            <Text style={styles.secondary}>
                                                {label}
                                            </Text>

                                        </View>
                                    );
                                })}

                            </>

                        )}

                    </>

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

    header: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },

    headerTitle: {
        flex: 1,
        fontSize: 19,
        fontWeight: '700',
        color: COLORS.text,
    },

    banner: {
        padding: 24,
        borderRadius: 24,
        gap: 12,
    },

    bannerTitle: {
        fontSize: 26,
        fontWeight: '800',
        color: '#FFFFFF',
    },

    bannerText: {
        fontSize: 13,
        color: '#FFFFFF',
    },

    heading: {
        fontSize: 19,
        fontWeight: '700',
        color: COLORS.text,
    },

    card: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderRadius: 16,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        gap: 12,
    },

    info: {
        flex: 1,
        gap: 5,
    },

    name: {
        fontSize: 14,
        fontWeight: '600',
        color: COLORS.text,
    },

    secondary: {
        fontSize: 12,
        color: COLORS.textSecondary,
    },

    value: {
        fontSize: 17,
        fontWeight: '700',
        color: COLORS.text,
    },
});
