
import {
    useEffect,
    useState,
    useCallback,
} from 'react';

import {
    View,
    Text,
    StyleSheet,
    ActivityIndicator,
    TouchableOpacity,
    Alert,
} from 'react-native';

import {
    Lock,
    LockOpen,
    Shield,
    Scan,
    Siren,
    History,
    RefreshCw,
} from 'lucide-react-native';

import { COLORS } from '@/constants/theme';

import DeviceCard from '@/components/devices/DeviceCard';
import DoorPreview from '@/components/devices/DoorPreview';
import SafetyBanner from '@/components/devices/SafetyBanner';

import ErrorMessage from '@/components/ui/ErrorMessage';

import { useRoomControl } from '@/hooks/useRoomControl';

import { historyService } from '@/services/history.service';

import { AccessLog } from '@/types/smarthome.types';

import { getErrorMessage } from '@/utils/error';

import { Keyboard } from 'lucide-react-native';

interface SecurityProps {
    roomId: number;
}

const EVENT_LABELS: Record<string, string> = {
    DOOR_LOCKED: 'Đã khóa cửa',
    DOOR_UNLOCKED: 'Đã mở khóa cửa',
    ACCESS_DENIED: 'Nhập sai mật khẩu',
    ARMED: 'Bật chế độ bảo vệ',
    DISARMED: 'Tắt chế độ bảo vệ',
};

const SOURCE_LABELS: Record<string, string> = {
    KEYPAD: 'Bàn phím',
    MQTT: 'Điều khiển từ xa',
    AUTO: 'Tự động',
    SECURITY: 'Hệ thống an ninh',
};

export default function Security({
    roomId,
}: SecurityProps) {

    const {
        room,
        loading,
        error,
        pendingDevice,
        busy,
        controlDevice,
        telemetry,
        liveState,
        liveAlert,
    } = useRoomControl(roomId);

    const [logs, setLogs] = useState<AccessLog[]>([]);

    const [historyLoading, setHistoryLoading] =
        useState(false);

    const [historyError, setHistoryError] =
        useState<string | null>(null);

    // Lấy lịch sử ra vào

    const loadHistory = useCallback(async () => {

        setHistoryLoading(true);
        setHistoryError(null);

        try {

            const response =
                await historyService.getAccessHistory({
                    range: '24h',
                    page: 1,
                    limit: 10,
                });

            setLogs(response.data);

        } catch (err) {

            setHistoryError(getErrorMessage(err));

        } finally {

            setHistoryLoading(false);

        }

    }, []);

    useEffect(() => {
        void loadHistory();
    }, [loadHistory]);

    if (loading && !room) {
        return (
            <ActivityIndicator
                size="large"
                color="#0F766E"
            />
        );
    }

    if (!room) {
        return (
            <ErrorMessage
                message={
                    error ?? 'Không có dữ liệu an ninh'
                }
            />
        );
    }

    // Bộ điều khiển

    const controller = room.controllers.find(
        item => item.ControllerCode === 'esp32-04'
    );

    const online =
        controller?.IsOnline === true && !error;

    // Thiết bị

    const door = room.devices.find(
        item => item.DeviceCode === 'lock'
    );

    const armed = room.devices.find(
        item => item.DeviceCode === 'armed'
    );

    const alarm = room.devices.find(
        item => item.DeviceCode === 'alarm'
    );

    // Cảm biến PIR

    const motion = room.sensors.find(
        item => item.SensorCode === 'motion'
    );

    const lockedValue =
        door?.StateValue ?? null;

    const armedValue =
        armed?.StateValue ?? null;

    const alarmValue =
        alarm?.StateValue ?? null;

    const motionValue =
        motion?.SensorValue ?? null;

    const motionDetected = motionValue === 1;

    const alarmActive = alarmValue === true;

    const blockedRaw =
    liveState?.keypadBlocked ??
    telemetry?.keypadBlocked;

const keypadBlocked =
    typeof blockedRaw === 'boolean'
        ? blockedRaw
        : null;

const attemptsRaw =
    liveState?.failedAttempts ??
    telemetry?.failedAttempts;

const failedAttempts =
    typeof attemptsRaw === 'number'
        ? attemptsRaw
        : null;

    // Điều khiển khóa cửa

    const handleDoorControl = () => {

        if (
            !door ||
            !online ||
            !door.IsOnline ||
            !door.IsControllable ||
            busy ||
            lockedValue === null
        ) {
            return;
        }

        const requestedValue = !lockedValue;

        if (requestedValue === false) {

            Alert.alert(
                'Xác nhận mở khóa',
                'Bạn có chắc chắn muốn mở khóa cửa? Chế độ bảo vệ sẽ được tắt.',
                [
                    {
                        text: 'Hủy',
                        style: 'cancel',
                    },
                    {
                        text: 'Mở khóa',
                        style: 'destructive',
                        onPress: () => {
                            void controlDevice(
                                door,
                                false
                            );
                        },
                    },
                ]
            );

        } else {

            void controlDevice(door, true);

        }
    };

    // Cảnh báo an ninh

    const renderSafetyBanner = () => {

        if (!online) {
            return (
                <SafetyBanner
                    status="offline"
                    title="ESP32 ngoại tuyến"
                    message="Không thể xác minh trạng thái an ninh hiện tại."
                />
            );
        }

        if (alarmValue === null) {
            return (
                <SafetyBanner
                    status="unknown"
                    title="Chưa xác định trạng thái"
                    message="Đang chờ dữ liệu báo động từ ESP32."
                />
            );
        }

        if (alarmActive) {
            return (
                <SafetyBanner
                    status="danger"
                    title="Cảnh báo an ninh!"
                    message="ESP32 đang báo động. Kiểm tra chuyển động hoặc sự kiện nhập sai mật khẩu."
                />
            );
        }

        if (lockedValue === null ||
            armedValue === null) {
            return (
                <SafetyBanner
                    status="unknown"
                    title="Đang chờ dữ liệu"
                    message="Chưa nhận đủ trạng thái khóa cửa và chế độ bảo vệ."
                />
            );
        }

        if (lockedValue === false) {
            return (
                <SafetyBanner
                    status="warning"
                    title="Cửa đang mở khóa"
                    message="Firmware sẽ tự động khóa lại theo thời gian đã cấu hình."
                />
            );
        }

        if (armedValue === false) {
            return (
                <SafetyBanner
                    status="warning"
                    title="Chế độ bảo vệ đang tắt"
                    message="Cửa đã khóa nhưng chế độ phát hiện xâm nhập chưa được bật."
                />
            );
        }

        return (
            <SafetyBanner
                status="normal"
                title="Chế độ bảo vệ đang bật"
                message="ESP32 đang báo cửa đã khóa và không có báo động."
            />
        );
    };

    const doorDisabled =
        !online ||
        !door?.IsOnline ||
        !door?.IsControllable ||
        busy ||
        lockedValue === null;

    const doorPending =
        door !== undefined &&
        pendingDevice === door.DeviceId;

    return (
        <View style={styles.container}>

            <ErrorMessage message={error} />

            {renderSafetyBanner()}

            {/* Khóa cửa */}

            <Text style={styles.heading}>
                Khóa cửa thông minh
            </Text>

            <DoorPreview
                locked={lockedValue}
                online={online}
            />

            <TouchableOpacity
                activeOpacity={0.8}
                disabled={doorDisabled}
                onPress={handleDoorControl}
                style={[
                    styles.doorButton,
                    {
                        backgroundColor: doorDisabled
                            ? '#94A3B8'
                            : lockedValue
                            ? '#EA580C'
                            : '#0F766E',
                    },
                ]}
            >

                {doorPending ? (

                    <ActivityIndicator
                        color="#FFFFFF"
                    />

                ) : (

                    <>
                        {lockedValue === true ? (
                            <LockOpen
                                size={22}
                                color="#FFFFFF"
                            />
                        ) : (
                            <Lock
                                size={22}
                                color="#FFFFFF"
                            />
                        )}

                        <Text style={styles.buttonText}>
                            {lockedValue === null
                                ? 'Chưa xác định'
                                : lockedValue
                                ? 'Mở khóa cửa'
                                : 'Khóa cửa'}
                        </Text>
                    </>

                )}

            </TouchableOpacity>

            {/* Chế độ bảo vệ */}

            <Text style={styles.heading}>
                Chế độ bảo vệ
            </Text>

            {armed && (
                <DeviceCard
                    title="Bảo vệ an ninh"
                    value={armed.StateValue}
                    icon={Shield}
                    online={online && armed.IsOnline}
                    pending={
                        pendingDevice === armed.DeviceId
                    }
                    disabled={
                        busy ||
                        !armed.IsControllable
                    }
                    onLabel="Đang kích hoạt"
                    offLabel="Đã tắt"
                    onChange={value => {

                        if (!value) {

                            Alert.alert(
                                'Tắt chế độ bảo vệ',
                                'Bạn có chắc chắn muốn tắt bảo vệ an ninh?',
                                [
                                    {
                                        text: 'Hủy',
                                        style: 'cancel',
                                    },
                                    {
                                        text: 'Xác nhận',
                                        onPress: () => {
                                            void controlDevice(
                                                armed,
                                                false
                                            );
                                        },
                                    },
                                ]
                            );

                        } else {

                            void controlDevice(
                                armed,
                                true
                            );

                        }
                    }}
                />
            )}

            {/* Giám sát cảm biến */}

            <Text style={styles.heading}>
                Giám sát an ninh
            </Text>

            <View style={styles.card}>

                <View style={[
                    styles.iconBox,
                    {
                        backgroundColor: motionDetected
                            ? '#FEF3C7'
                            : '#F1F5F9',
                    },
                ]}>

                    <Scan
                        size={27}
                        color={motionDetected
                            ? '#D97706'
                            : COLORS.textSecondary}
                    />

                </View>

                <View style={styles.info}>

                    <Text style={styles.name}>
                        Cảm biến chuyển động PIR
                    </Text>

                    <Text style={styles.secondary}>
                        {!online
                            ? 'Ngoại tuyến'
                            : motionValue === null
                            ? 'Chưa có dữ liệu'
                            : motionDetected
                            ? 'Phát hiện chuyển động'
                            : 'Không phát hiện chuyển động'}
                    </Text>

                    <Text style={styles.smallText}>
                        Dữ liệu đã lưu gần nhất
                    </Text>

                </View>

            </View>

            {/* Còi báo động */}

            <View style={styles.card}>

                <View style={[
                    styles.iconBox,
                    {
                        backgroundColor: alarmActive
                            ? '#FEE2E2'
                            : '#F1F5F9',
                    },
                ]}>

                    <Siren
                        size={27}
                        color={alarmActive
                            ? COLORS.danger
                            : COLORS.textSecondary}
                    />

                </View>

                <View style={styles.info}>

                    <Text style={styles.name}>
                        Còi báo động
                    </Text>

                    <Text style={[
                        styles.secondary,
                        {
                            color: online && alarmActive
                                ? COLORS.danger
                                : COLORS.textSecondary,
                        },
                    ]}>
                        {!online
                            ? 'Ngoại tuyến'
                            : alarmValue === null
                            ? 'Chưa xác định'
                            : alarmActive
                            ? 'Đang báo động'
                            : 'Không hoạt động'}
                    </Text>

                    <Text style={styles.smallText}>
                        Chỉ giám sát
                    </Text>

                </View>

                <Lock
                    size={18}
                    color={COLORS.textSecondary}
                />

            </View>


<View style={styles.card}>

    <View style={[
        styles.iconBox,
        {
            backgroundColor: keypadBlocked
                ? '#FEE2E2'
                : '#F1F5F9',
        },
    ]}>

        <Keyboard
            size={27}
            color={keypadBlocked
                ? COLORS.danger
                : COLORS.textSecondary}
        />

    </View>

    <View style={styles.info}>

        <Text style={styles.name}>
            Bàn phím Keypad
        </Text>

        <Text style={[
            styles.secondary,
            {
                color: keypadBlocked
                    ? COLORS.danger
                    : COLORS.textSecondary,
            },
        ]}>

            {!online
                ? 'Ngoại tuyến'
                : keypadBlocked === null
                ? 'Đang chờ dữ liệu realtime'
                : keypadBlocked
                ? 'Đã khóa tạm thời'
                : 'Đang hoạt động'}

        </Text>

        <Text style={styles.smallText}>
            Số lần nhập sai: {
                failedAttempts ?? '--'
            }/3
        </Text>

    </View>

</View>

{online && liveAlert?.active === true && (

    <SafetyBanner
        status="danger"
        title="Cảnh báo an ninh"
        message={String(
            liveAlert.message ??
            'Phát hiện sự cố an ninh'
        )}
    />

)}


            {/* Lịch sử ra vào */}

            <View style={styles.headingRow}>

                <History
                    size={22}
                    color="#0F766E"
                />

                <Text style={[
                    styles.heading,
                    { flex: 1 },
                ]}>
                    Lịch sử ra vào
                </Text>

                <TouchableOpacity
                    disabled={historyLoading}
                    onPress={() => {
                        void loadHistory();
                    }}
                    style={styles.refreshButton}
                >
                    {historyLoading ? (
                        <ActivityIndicator
                            color="#0F766E"
                        />
                    ) : (
                        <RefreshCw
                            size={20}
                            color="#0F766E"
                        />
                    )}
                </TouchableOpacity>

            </View>

            <Text style={styles.smallText}>
                10 sự kiện gần nhất trong 24 giờ
            </Text>

            <ErrorMessage message={historyError} />

            {logs.length === 0 &&
                !historyLoading &&
                !historyError && (
                    <View style={styles.emptyBox}>
                        <History
                            size={30}
                            color={COLORS.textLight}
                        />
                        <Text style={styles.secondary}>
                            Chưa có lịch sử ra vào
                        </Text>
                    </View>
                )}

            {logs.map(item => {

                const denied =
                    item.EventType === 'ACCESS_DENIED';

                const EventIcon = denied
                    ? Shield
                    : item.EventType === 'DOOR_UNLOCKED'
                    ? LockOpen
                    : item.EventType === 'DOOR_LOCKED'
                    ? Lock
                    : Shield;

                const eventColor = denied
                    ? COLORS.danger
                    : '#0F766E';

                return (
                    <View
                        key={String(item.LogId)}
                        style={styles.card}
                    >

                        <View style={[
                            styles.iconBox,
                            {
                                backgroundColor: denied
                                    ? '#FEE2E2'
                                    : '#CCFBF1',
                            },
                        ]}>

                            <EventIcon
                                size={23}
                                color={eventColor}
                            />

                        </View>

                        <View style={styles.info}>

                            <Text style={[
                                styles.name,
                                { color: eventColor },
                            ]}>
                                {EVENT_LABELS[item.EventType]
                                    ?? item.EventType}
                            </Text>

                            <Text style={styles.secondary}>
                                {SOURCE_LABELS[item.Source]
                                    ?? item.Source}
                            </Text>

                            {denied && (
                                <Text style={styles.smallText}>
                                    Số lần nhập sai: {
                                        item.FailedAttempts ?? '--'
                                    }
                                </Text>
                            )}

                            <Text style={styles.smallText}>
                                {new Date(
                                    item.CreatedAt
                                ).toLocaleString('vi-VN')}
                            </Text>

                        </View>

                    </View>
                );
            })}

            {/* Quy tắc hoạt động */}

            <View style={styles.ruleBox}>

                <Text style={styles.ruleTitle}>
                    Quy tắc an ninh
                </Text>

                <Text style={styles.ruleText}>
                    • Tự động khóa cửa sau 5 giây.
                </Text>

                <Text style={styles.ruleText}>
                    • Nhập sai mật khẩu 3 lần:
                    khóa Keypad trong 30 giây.
                </Text>

                <Text style={styles.ruleText}>
                    • Bảo vệ bật, cửa khóa và có chuyển động:
                    kích hoạt báo động.
                </Text>

                <Text style={styles.ruleText}>
                    • Mở khóa thành công sẽ tắt
                    chế độ bảo vệ.
                </Text>

                <Text style={styles.ruleText}>
                    • Còi báo động không thể điều khiển
                    trực tiếp từ ứng dụng.
                </Text>

            </View>

        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        gap: 16,
    },

    heading: {
        fontSize: 19,
        fontWeight: '700',
        color: COLORS.text,
    },

    headingRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },

    doorButton: {
        minHeight: 54,
        borderRadius: 14,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
    },

    buttonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '700',
    },

    card: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 15,
        backgroundColor: COLORS.surface,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: COLORS.border,
        gap: 12,
    },

    iconBox: {
        width: 48,
        height: 48,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },

    info: {
        flex: 1,
        gap: 5,
    },

    name: {
        fontSize: 14,
        fontWeight: '700',
        color: COLORS.text,
    },

    secondary: {
        fontSize: 12,
        color: COLORS.textSecondary,
    },

    smallText: {
        fontSize: 11,
        color: COLORS.textSecondary,
    },

    refreshButton: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: '#CCFBF1',
        alignItems: 'center',
        justifyContent: 'center',
    },

    emptyBox: {
        backgroundColor: COLORS.surface,
        borderRadius: 16,
        padding: 24,
        alignItems: 'center',
        gap: 12,
    },

    ruleBox: {
        backgroundColor: '#F0FDFA',
        borderRadius: 18,
        padding: 18,
        gap: 10,
    },

    ruleTitle: {
        fontSize: 15,
        fontWeight: '700',
        color: '#0F766E',
    },

    ruleText: {
        fontSize: 13,
        lineHeight: 21,
        color: '#334155',
    },
});
