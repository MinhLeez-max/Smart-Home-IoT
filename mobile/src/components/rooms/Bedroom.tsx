
import {
    View,
    Text,
    StyleSheet,
    ActivityIndicator,
} from 'react-native';

import {
    Thermometer,
    Droplets,
    Sun,
    Lightbulb,
    Blinds,
    Info,
} from 'lucide-react-native';

import { COLORS } from '@/constants/theme';

import SensorCard from '@/components/devices/SensorCard';
import DeviceCard from '@/components/devices/DeviceCard';
import ModeSelector from '@/components/devices/ModeSelector';
import CurtainPreview from '@/components/devices/CurtainPreview';

import ErrorMessage from '@/components/ui/ErrorMessage';

import { useRoomControl } from '@/hooks/useRoomControl';

interface BedroomProps {
    roomId: number;
}

export default function Bedroom({
    roomId,
}: BedroomProps) {

    const {
        room,
        loading,
        error,
        pendingDevice,
        pendingMode,
        busy,
        controlDevice,
        changeMode,
    } = useRoomControl(roomId);

    if (loading && !room) {
        return (
            <ActivityIndicator
                size="large"
                color="#9333EA"
            />
        );
    }

    if (!room) {
        return (
            <ErrorMessage
                message={
                    error ?? 'Không có dữ liệu phòng ngủ'
                }
            />
        );
    }

    const controller = room.controllers.find(
        item => item.ControllerCode === 'esp32-02'
    );

    const online = controller?.IsOnline === true;

    const mode = controller?.Mode === 'MANUAL'
        ? 'MANUAL'
        : 'AUTO';

    // Tìm cảm biến

    const temperature = room.sensors.find(
        item => item.SensorCode === 'temperature'
    );

    const humidity = room.sensors.find(
        item => item.SensorCode === 'humidity'
    );

    const lux = room.sensors.find(
        item => item.SensorCode === 'lux'
    );

    // Tìm thiết bị

    const light = room.devices.find(
        item => item.DeviceCode === 'light'
    );

    const curtain = room.devices.find(
        item => item.DeviceCode === 'curtain'
    );

    const formatValue = (
        value: number | null | undefined
    ) => {
        return value == null
            ? null
            : Number(value.toFixed(1));
    };

    const luxValue = formatValue(lux?.SensorValue);

    const lightStatus = luxValue === null
        ? 'Chưa có dữ liệu'
        : luxValue < 100
        ? 'Ánh sáng yếu'
        : 'Đủ ánh sáng';

    return (
        <View style={styles.container}>

            <ErrorMessage message={error} />

            {!online && (
                <View style={styles.warning}>

                    <Info
                        size={21}
                        color={COLORS.danger}
                    />

                    <Text style={styles.warningText}>
                        ESP32 đang ngoại tuyến.
                        Không thể điều khiển thiết bị.
                    </Text>

                </View>
            )}

            {/* Cảm biến */}

            <Text style={styles.heading}>
                Dữ liệu cảm biến
            </Text>

            <View style={styles.row}>

                <SensorCard
                    title="Nhiệt độ"
                    value={formatValue(
                        temperature?.SensorValue
                    )}
                    unit="°C"
                    icon={Thermometer}
                    color="#EA580C"
                    online={online}
                />

                <SensorCard
                    title="Độ ẩm"
                    value={formatValue(
                        humidity?.SensorValue
                    )}
                    unit="%"
                    icon={Droplets}
                    color="#2563EB"
                    online={online}
                />

            </View>

            {/* Cảm biến ánh sáng */}

            <View style={styles.luxCard}>

                <View style={styles.sunIcon}>
                    <Sun
                        size={30}
                        color="#EAB308"
                    />
                </View>

                <View style={styles.info}>

                    <Text style={styles.sensorName}>
                        Cường độ ánh sáng
                    </Text>

                    <Text style={styles.luxValue}>
                        {luxValue ?? '--'}

                        <Text style={styles.unit}>
                            {' '}lux
                        </Text>
                    </Text>

                    <Text style={styles.secondary}>
                        {online
                            ? lightStatus
                            : 'Ngoại tuyến · Dữ liệu cũ'}
                    </Text>

                </View>

            </View>

            {/* Hình ảnh rèm cửa */}

            <Text style={styles.heading}>
                Rèm cửa thông minh
            </Text>

            <CurtainPreview
                open={curtain?.StateValue ?? null}
                lux={luxValue}
                online={online}
            />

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

            {/* Điều khiển */}

            <Text style={styles.heading}>
                Điều khiển thiết bị
            </Text>

            {light && (
                <DeviceCard
                    title="Đèn phòng ngủ"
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

            {curtain && (
                <DeviceCard
                    title="Rèm cửa"
                    value={curtain.StateValue}
                    icon={Blinds}
                    online={online && curtain.IsOnline}
                    pending={
                        pendingDevice === curtain.DeviceId
                    }
                    disabled={busy}
                    onLabel="Đang mở"
                    offLabel="Đang đóng"
                    onChange={value => {
                        void controlDevice(
                            curtain,
                            value
                        );
                    }}
                />
            )}

            {/* Quy tắc tự động */}

            <View style={styles.ruleBox}>

                <Text style={styles.ruleTitle}>
                    Quy tắc tự động
                </Text>

                <Text style={styles.ruleText}>
                    • Ánh sáng dưới 100 lux:
                    bật đèn và đóng rèm.
                </Text>

                <Text style={styles.ruleText}>
                    • Ánh sáng từ 100 lux:
                    tắt đèn và mở rèm.
                </Text>

                <Text style={styles.ruleText}>
                    • Điều khiển trực tiếp đèn hoặc rèm
                    sẽ chuyển sang MANUAL.
                </Text>

            </View>

            <Text style={styles.footer}>
                Cảm biến hiển thị dữ liệu đã lưu gần nhất.
            </Text>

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

    luxCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        backgroundColor: COLORS.surface,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: COLORS.border,
        gap: 14,
    },

    sunIcon: {
        width: 58,
        height: 58,
        borderRadius: 18,
        backgroundColor: '#FEF9C3',
        alignItems: 'center',
        justifyContent: 'center',
    },

    info: {
        flex: 1,
        gap: 5,
    },

    sensorName: {
        fontSize: 13,
        color: COLORS.textSecondary,
    },

    luxValue: {
        fontSize: 28,
        fontWeight: '800',
        color: COLORS.text,
    },

    unit: {
        fontSize: 15,
        fontWeight: '500',
        color: COLORS.textSecondary,
    },

    secondary: {
        fontSize: 12,
        color: COLORS.textSecondary,
    },

    warning: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FEE2E2',
        borderRadius: 14,
        padding: 14,
        gap: 10,
    },

    warningText: {
        flex: 1,
        fontSize: 12,
        lineHeight: 18,
        color: '#B91C1C',
    },

    ruleBox: {
        backgroundColor: '#F3E8FF',
        borderRadius: 18,
        padding: 18,
        gap: 10,
    },

    ruleTitle: {
        fontSize: 15,
        fontWeight: '700',
        color: '#7E22CE',
    },

    ruleText: {
        fontSize: 13,
        lineHeight: 21,
        color: '#334155',
    },

    footer: {
        textAlign: 'center',
        fontSize: 11,
        color: COLORS.textSecondary,
    },
});
