
import {
    View,
    Text,
    StyleSheet,
    ActivityIndicator,
} from 'react-native';

import {
    Thermometer,
    Droplets,
    Wind,
    Lightbulb,
    Fan,
    Siren,
    Lock,
    Info,
} from 'lucide-react-native';

import { COLORS } from '@/constants/theme';

import SensorCard from '@/components/devices/SensorCard';
import DeviceCard from '@/components/devices/DeviceCard';
import ModeSelector from '@/components/devices/ModeSelector';
import SafetyBanner from '@/components/devices/SafetyBanner';

import ErrorMessage from '@/components/ui/ErrorMessage';

import { useRoomControl } from '@/hooks/useRoomControl';

interface KitchenProps {
    roomId: number;
}

export default function Kitchen({
    roomId,
}: KitchenProps) {

    const {
        room,
        loading,
        error,
        pendingDevice,
        pendingMode,
        busy,
        controlDevice,
        changeMode,
        telemetry,
        liveAlert,
    } = useRoomControl(roomId);

    if (loading && !room) {
        return (
            <ActivityIndicator
                size="large"
                color="#EA580C"
            />
        );
    }

    if (!room) {
        return (
            <ErrorMessage
                message={
                    error ?? 'Không có dữ liệu nhà bếp'
                }
            />
        );
    }

    // Bộ điều khiển ESP32

    const controller = room.controllers.find(
        item => item.ControllerCode === 'esp32-03'
    );

    const online =
        controller?.IsOnline === true && !error;

    const mode = controller?.Mode === 'MANUAL'
        ? 'MANUAL'
        : 'AUTO';

    // Cảm biến

    const temperature = room.sensors.find(
        item => item.SensorCode === 'temperature'
    );

    const humidity = room.sensors.find(
        item => item.SensorCode === 'humidity'
    );

    const gas = room.sensors.find(
        item => item.SensorCode === 'gasDetected'
    );

    // Thiết bị

    const light = room.devices.find(
        item => item.DeviceCode === 'light'
    );

    const fan = room.devices.find(
        item => item.DeviceCode === 'fan'
    );

    const alarm = room.devices.find(
        item => item.DeviceCode === 'alarm'
    );

    // Giá trị cảm biến

    const temperatureValue =
        temperature?.SensorValue ?? null;

    const humidityValue =
        humidity?.SensorValue ?? null;

    
const realtimeGas =
    typeof telemetry?.gasDetected === 'boolean'
        ? telemetry.gasDetected
        : null;

const gasValue =
    realtimeGas !== null
        ? (realtimeGas ? 1 : 0)
        : (gas?.SensorValue ?? null);

const gasDetected = gasValue === 1;


    const highTemperature =
        temperatureValue !== null
        && temperatureValue >= 50;

    // Trạng thái báo động do ESP32 gửi về

    const alarmValue =
        alarm?.StateValue ?? null;

    const alarmActive = alarmValue === true;

    // Ưu tiên trạng thái báo động mới nhất.
    // Không cho điều khiển quạt nếu chưa biết
    // trạng thái báo động.

    const protectionLocked =
        alarmValue !== false;

    const formatValue = (
        value: number | null
    ) => {
        return value === null
            ? null
            : Number(value.toFixed(1));
    };

    const renderSafetyBanner = () => {

        if (!online) {
            return (
                <SafetyBanner
                    status="offline"
                    title="Không có kết nối"
                    message="Không thể xác minh trạng thái hiện tại của ESP32."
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
                    title={
                        gasDetected && highTemperature
                            ? 'Cảnh báo gas và nhiệt độ cao!'
                            : gasDetected
                            ? 'Cảnh báo rò rỉ gas!'
                            : highTemperature
                            ? 'Cảnh báo nhiệt độ cao!'
                            : 'Hệ thống đang báo động!'
                    }
                    message="ESP32 đã kích hoạt bảo vệ. Không thể tắt quạt trong mô phỏng."
                />
            );
        }

        if (gasDetected || highTemperature) {
            return (
                <SafetyBanner
                    status="warning"
                    title="Dữ liệu cảm biến bất thường"
                    message="Giá trị cảm biến đã lưu gần nhất vượt ngưỡng. Đang chờ cập nhật."
                />
            );
        }

        if (gasValue === null
            || temperatureValue === null) {
            return (
                <SafetyBanner
                    status="unknown"
                    title="Đang chờ dữ liệu cảm biến"
                    message="Chưa nhận đủ dữ liệu nhiệt độ và gas."
                />
            );
        }

        if (temperatureValue >= 35) {
            return (
                <SafetyBanner
                    status="warning"
                    title="Nhiệt độ nhà bếp tăng cao"
                    message="Quạt tự động bật khi hệ thống ở chế độ AUTO."
                />
            );
        }

        return (
            <SafetyBanner
                status="normal"
                title="Hệ thống hoạt động bình thường"
                message="ESP32 không báo động. Dữ liệu cảm biến gần nhất trong ngưỡng."
            />
        );
    };

    return (
        <View style={styles.container}>

            <ErrorMessage message={error} />

            {/* Cảnh báo an toàn */}

            {online && liveAlert?.active === true ? (
            <SafetyBanner
                status="danger"
                title="Cảnh báo nhà bếp!"
                message={String(
                    liveAlert.message ??
                    'Phát hiện nguy hiểm trong nhà bếp'
                )}
            />
        ) : (
            renderSafetyBanner()
        )}

            {/* Cảm biến */}

            <Text style={styles.heading}>
                Dữ liệu cảm biến
            </Text>

            <View style={styles.row}>

                <SensorCard
                    title="Nhiệt độ"
                    value={formatValue(
                        temperatureValue
                    )}
                    unit="°C"
                    icon={Thermometer}
                    color={
                        highTemperature
                            ? COLORS.danger
                            : '#EA580C'
                    }
                    online={online}
                />

                <SensorCard
                    title="Độ ẩm"
                    value={formatValue(
                        humidityValue
                    )}
                    unit="%"
                    icon={Droplets}
                    color="#2563EB"
                    online={online}
                />

            </View>

            {/* Cảm biến gas */}

            <View style={styles.card}>

                <View style={[
                    styles.iconBox,
                    {
                        backgroundColor: gasDetected
                            ? '#FEE2E2'
                            : '#DCFCE7',
                    },
                ]}>

                    <Wind
                        size={28}
                        color={gasDetected
                            ? COLORS.danger
                            : COLORS.success}
                    />

                </View>

                <View style={styles.info}>

                    <Text style={styles.name}>
                        Cảm biến gas MQ-2
                    </Text>

                    <Text style={[
                        styles.secondary,
                        {
                            color: !online
                                ? COLORS.textSecondary
                                : gasDetected
                                ? COLORS.danger
                                : COLORS.textSecondary,
                        },
                    ]}>

                        {!online
                            ? 'Ngoại tuyến'
                            : gasValue === null
                            ? 'Chưa có dữ liệu'
                            : gasDetected
                            ? 'Phát hiện gas'
                            : 'Không phát hiện gas'}

                    </Text>

                    <Text style={styles.smallText}>
    {realtimeGas !== null
        ? 'Dữ liệu realtime'
        : 'Dữ liệu đã lưu gần nhất'}
</Text>

                </View>

            </View>

            {/* Chế độ hoạt động */}

            <Text style={styles.heading}>
                Chế độ hoạt động
            </Text>

            {controller && (
                <ModeSelector
                    mode={mode}
                    online={online}
                    pending={pendingMode}
                    disabled={busy}
                    onChange={value => {
                        void changeMode(
                            controller.ControllerId,
                            value
                        );
                    }}
                />
            )}

            {/* Điều khiển thiết bị */}

            <Text style={styles.heading}>
                Điều khiển thiết bị
            </Text>

            {light && (
                <DeviceCard
                    title="Đèn nhà bếp"
                    value={light.StateValue}
                    icon={Lightbulb}
                    online={online && light.IsOnline}
                    pending={
                        pendingDevice === light.DeviceId
                    }
                    disabled={busy}
                    onChange={value => {
                        void controlDevice(light, value);
                    }}
                />
            )}

            {fan && (
                <DeviceCard
                    title="Quạt thông gió"
                    value={fan.StateValue}
                    icon={Fan}
                    online={online && fan.IsOnline}
                    pending={
                        pendingDevice === fan.DeviceId
                    }
                    disabled={
                        busy || protectionLocked
                    }
                    onChange={value => {
                        if (!protectionLocked) {
                            void controlDevice(
                                fan,
                                value
                            );
                        }
                    }}
                />
            )}

            {online && protectionLocked && (
                <View style={styles.lockBox}>

                    <Lock
                        size={18}
                        color="#B45309"
                    />

                    <Text style={styles.lockText}>
                        {alarmActive
                            ? 'Quạt đang bị khóa điều khiển do hệ thống báo động.'
                            : 'Đang chờ xác định trạng thái báo động trước khi cho phép điều khiển quạt.'}
                    </Text>

                </View>
            )}

            {/* Còi báo động: chỉ giám sát */}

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
                        size={28}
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
                            color: alarmActive && online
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
                    size={19}
                    color={COLORS.textSecondary}
                />

            </View>

            {/* Quy tắc tự động */}

            <View style={styles.ruleBox}>

                <Text style={styles.ruleTitle}>
                    Quy tắc hoạt động
                </Text>

                <Text style={styles.ruleText}>
                    • Từ 35°C: bật quạt ở chế độ AUTO.
                </Text>

                <Text style={styles.ruleText}>
                    • Dưới 35°C: tắt quạt ở chế độ AUTO
                    nếu không có báo động.
                </Text>

                <Text style={styles.ruleText}>
                    • Từ 50°C: kích hoạt báo động.
                </Text>

                <Text style={styles.ruleText}>
                    • Phát hiện gas: kích hoạt báo động.
                </Text>

                <Text style={styles.ruleText}>
                    • Khi báo động, ESP32 ưu tiên
                    chế độ bảo vệ mô phỏng.
                </Text>

                <Text style={styles.ruleText}>
                    • Còi báo động không thể tắt
                    trực tiếp từ ứng dụng.
                </Text>

            </View>

            <View style={styles.noteBox}>

                <Info
                    size={18}
                    color={COLORS.textSecondary}
                />

                <Text style={styles.noteText}>
                    Đây là hệ thống mô phỏng Wokwi,
                    không thay thế thiết bị báo cháy
                    và báo rò rỉ gas chuyên dụng.
                </Text>

            </View>

        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        gap: 16,
    },

    row: {
        flexDirection: 'row',
        gap: 12,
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
        backgroundColor: COLORS.surface,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: COLORS.border,
        gap: 12,
    },

    iconBox: {
        width: 52,
        height: 52,
        borderRadius: 16,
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
    },

    smallText: {
        fontSize: 11,
        color: COLORS.textSecondary,
    },

    lockBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FEF3C7',
        borderRadius: 12,
        padding: 12,
        gap: 10,
    },

    lockText: {
        flex: 1,
        fontSize: 12,
        lineHeight: 18,
        color: '#B45309',
    },

    ruleBox: {
        backgroundColor: '#FFF7ED',
        borderRadius: 18,
        padding: 18,
        gap: 10,
    },

    ruleTitle: {
        fontSize: 15,
        fontWeight: '700',
        color: '#C2410C',
    },

    ruleText: {
        fontSize: 13,
        lineHeight: 21,
        color: '#334155',
    },

    noteBox: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },

    noteText: {
        flex: 1,
        fontSize: 11,
        lineHeight: 17,
        color: COLORS.textSecondary,
    },
});
