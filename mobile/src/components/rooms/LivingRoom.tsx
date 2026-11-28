
import {
    View,
    Text,
    StyleSheet,
    ActivityIndicator,
} from 'react-native';

import {
    Thermometer,
    Droplets,
    ScanLine,
    Lightbulb,
    Fan,
    Info,
} from 'lucide-react-native';

import { COLORS } from '@/constants/theme';

import SensorCard from '@/components/devices/SensorCard';
import DeviceCard from '@/components/devices/DeviceCard';
import ModeSelector from '@/components/devices/ModeSelector';
import ErrorMessage from '@/components/ui/ErrorMessage';

import { useRoomControl } from '@/hooks/useRoomControl';

interface LivingRoomProps {
    roomId: number;
}

export default function LivingRoom({
    roomId,
}: LivingRoomProps) {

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
                color={COLORS.primary}
            />
        );
    }

    if (!room) {
        return (
            <ErrorMessage message={
                error ?? 'Không có dữ liệu phòng'
            } />
        );
    }

    const controller = room.controllers.find(
        item => item.ControllerCode === 'esp32-01'
    );

    const online = controller?.IsOnline === true;

    const mode = controller?.Mode === 'MANUAL'
        ? 'MANUAL'
        : 'AUTO';

    const temperature = room.sensors.find(
        item => item.SensorCode === 'temperature'
    );

    const humidity = room.sensors.find(
        item => item.SensorCode === 'humidity'
    );

    const motion = room.sensors.find(
        item => item.SensorCode === 'motion'
    );

    const light = room.devices.find(
        item => item.DeviceCode === 'light'
    );

    const fan = room.devices.find(
        item => item.DeviceCode === 'fan'
    );

    const motionValue = motion?.SensorValue;

    const motionDetected = motionValue === 1;

    const formatValue = (
        value: number | null | undefined
    ) => {
        return value == null
            ? null
            : Number(value.toFixed(1));
    };

    return (
        <View style={styles.container}>

            <ErrorMessage message={error} />

            {!online && (
                <View style={styles.warning}>
                    <Info size={20} color="#DC2626" />

                    <Text style={styles.warningText}>
                        ESP32 đang ngoại tuyến.
                        Không thể điều khiển thiết bị.
                    </Text>
                </View>
            )}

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

            <View style={styles.motionCard}>

                <View style={[
                    styles.motionIcon,
                    {
                        backgroundColor: motionDetected
                            ? '#DCFCE7'
                            : '#F1F5F9',
                    },
                ]}>

                    <ScanLine
                        size={26}
                        color={motionDetected
                            ? COLORS.success
                            : COLORS.textSecondary}
                    />

                </View>

                <View style={styles.info}>

                    <Text style={styles.name}>
                        Cảm biến chuyển động
                    </Text>

                    <Text style={[
                        styles.secondary,
                        {
                            color: online && motionDetected
                                ? COLORS.success
                                : COLORS.textSecondary,
                        },
                    ]}>
                        {!online
                            ? 'Ngoại tuyến'
                            : motionValue == null
                            ? 'Chưa có dữ liệu'
                            : motionDetected
                            ? 'Phát hiện chuyển động'
                            : 'Không có chuyển động'}
                    </Text>

                </View>

            </View>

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

            <Text style={styles.heading}>
                Điều khiển thiết bị
            </Text>

            {light && (
                <DeviceCard
                    title="Đèn phòng khách"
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
                    title="Quạt phòng khách"
                    value={fan.StateValue}
                    icon={Fan}
                    online={online && fan.IsOnline}
                    pending={
                        pendingDevice === fan.DeviceId
                    }
                    disabled={busy}
                    onChange={value => {
                        void controlDevice(fan, value);
                    }}
                />
            )}

            <View style={styles.ruleBox}>

                <Text style={styles.ruleTitle}>
                    Quy tắc tự động
                </Text>

                <Text style={styles.ruleText}>
                    • Nhiệt độ từ 30°C: bật quạt.
                </Text>

                <Text style={styles.ruleText}>
                    • Nhiệt độ dưới 30°C: tắt quạt.
                </Text>

                <Text style={styles.ruleText}>
                    • Có chuyển động: bật đèn.
                </Text>

                <Text style={styles.ruleText}>
                    • Không có chuyển động: tắt đèn.
                </Text>

                <Text style={styles.ruleText}>
                    • Điều khiển trực tiếp sẽ chuyển
                    hệ thống sang MANUAL.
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

    motionCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 18,
        gap: 12,
    },

    motionIcon: {
        width: 48,
        height: 48,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },

    info: {
        flex: 1,
        gap: 6,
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

    warning: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 14,
        borderRadius: 14,
        backgroundColor: '#FEE2E2',
        gap: 10,
    },

    warningText: {
        flex: 1,
        color: '#B91C1C',
        fontSize: 12,
        lineHeight: 18,
    },

    ruleBox: {
        padding: 18,
        backgroundColor: '#EFF6FF',
        borderRadius: 18,
        gap: 9,
    },

    ruleTitle: {
        fontSize: 15,
        fontWeight: '700',
        color: '#1D4ED8',
    },

    ruleText: {
        fontSize: 13,
        lineHeight: 20,
        color: '#334155',
    },

    footer: {
        textAlign: 'center',
        fontSize: 11,
        color: COLORS.textSecondary,
    },
});
