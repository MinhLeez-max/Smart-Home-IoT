
import {
    View,
    Text,
    StyleSheet,
    ActivityIndicator,
} from 'react-native';

import {
    Droplets,
    Sun,
    Lightbulb,
    Sprout,
    Info,
} from 'lucide-react-native';

import { COLORS } from '@/constants/theme';

import SensorCard from '@/components/devices/SensorCard';
import DeviceCard from '@/components/devices/DeviceCard';
import ModeSelector from '@/components/devices/ModeSelector';
import SafetyBanner from '@/components/devices/SafetyBanner';
import GardenPreview from '@/components/devices/GardenPreview';

import ErrorMessage from '@/components/ui/ErrorMessage';

import { useRoomControl } from '@/hooks/useRoomControl';

interface GardenProps {
    roomId: number;
}

export default function Garden({
    roomId,
}: GardenProps) {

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
                color="#15803D"
            />
        );
    }

    if (!room) {
        return (
            <ErrorMessage
                message={
                    error ?? 'Không có dữ liệu sân vườn'
                }
            />
        );
    }

    // Bộ điều khiển

    const controller = room.controllers.find(
        item => item.ControllerCode === 'esp32-05'
    );

    const online =
        controller?.IsOnline === true && !error;

    const mode = controller?.Mode === 'MANUAL'
        ? 'MANUAL'
        : 'AUTO';

    // Cảm biến

    const soil = room.sensors.find(
        item => item.SensorCode === 'soilMoisture'
    );

    const lux = room.sensors.find(
        item => item.SensorCode === 'lux'
    );

    // Thiết bị

    const pump = room.devices.find(
        item => item.DeviceCode === 'pump'
    );

    const light = room.devices.find(
        item => item.DeviceCode === 'light'
    );

    // Giá trị hiện tại

    const soilValue =
        soil?.SensorValue ?? null;

    const luxValue =
        lux?.SensorValue ?? null;

    const pumpValue =
        pump?.StateValue ?? null;

    const lightValue =
        light?.StateValue ?? null;
    
    // Cảnh báo đất khô realtime
const dryAlert =
    typeof telemetry?.dryAlert === 'boolean'
        ? telemetry.dryAlert
        : null;

    const validSoil =
        soilValue !== null &&
        Number.isFinite(soilValue) &&
        soilValue >= 0 &&
        soilValue <= 100;

    const soilPercent =
        validSoil ? soilValue : null;

    const validLux =
        luxValue !== null &&
        Number.isFinite(luxValue) &&
        luxValue >= 0;

    const lightLevel =
        validLux ? luxValue : null;

    const soilColor =
        soilPercent === null
            ? COLORS.textSecondary
            : soilPercent < 15
            ? COLORS.danger
            : soilPercent < 30
            ? '#D97706'
            : COLORS.success;

    const formatValue = (
        value: number | null
    ) => {
        return value === null
            ? null
            : Number(value.toFixed(1));
    };

    // Cảnh báo độ ẩm đất

    const renderSafetyBanner = () => {

        if (!online) {
            return (
                <SafetyBanner
                    status="offline"
                    title="ESP32 ngoại tuyến"
                    message="Không thể xác minh trạng thái hiện tại của sân vườn."
                />
            );
        }
        if (
        dryAlert === true ||
        liveAlert?.active === true
    ) {
        return (
            <SafetyBanner
                status="danger"
                title="Cảnh báo đất quá khô!"
                message="ESP32 phát hiện độ ẩm đất dưới ngưỡng cảnh báo."
            />
        );
    }

        if (soilPercent === null) {
            return (
                <SafetyBanner
                    status="unknown"
                    title="Chưa có dữ liệu hợp lệ"
                    message="Đang chờ dữ liệu độ ẩm đất từ ESP32."
                />
            );
        }

        if (soilPercent < 15) {
            return (
                <SafetyBanner
                    status="danger"
                    title="Cảnh báo đất quá khô!"
                    message={
                        `Độ ẩm đất gần nhất là ${
                            soilPercent.toFixed(1)
                        }%. Kiểm tra hệ thống tưới cây.`
                    }
                />
            );
        }

        if (soilPercent < 30) {
            return (
                <SafetyBanner
                    status="warning"
                    title="Đất đang khô"
                    message="Ở chế độ AUTO, ESP32 sẽ bật máy bơm khi độ ẩm đất dưới 30%."
                />
            );
        }

        if (soilPercent < 60) {
            return (
                <SafetyBanner
                    status="normal"
                    title="Độ ẩm đất trong vùng duy trì"
                    message="Ở chế độ AUTO, máy bơm giữ nguyên trạng thái trước đó."
                />
            );
        }

        return (
            <SafetyBanner
                status="normal"
                title="Độ ẩm đất đạt ngưỡng tắt bơm"
                message="Ở chế độ AUTO, máy bơm sẽ tắt khi độ ẩm đất từ 60%."
            />
        );
    };

    return (
        <View style={styles.container}>

            <ErrorMessage message={error} />

            {renderSafetyBanner()}

            {/* Minh họa sân vườn */}

            <GardenPreview
                soilMoisture={soilPercent}
                lux={lightLevel}
                pump={pumpValue}
                light={lightValue}
                online={online}
            />

            {/* Cảm biến */}

            <Text style={styles.heading}>
                Dữ liệu cảm biến
            </Text>

            <View style={styles.row}>

                <SensorCard
                    title="Độ ẩm đất"
                    value={formatValue(soilPercent)}
                    unit="%"
                    icon={Droplets}
                    color={soilColor}
                    online={online}
                />

                <SensorCard
                    title="Ánh sáng"
                    value={formatValue(lightLevel)}
                    unit="lux"
                    icon={Sun}
                    color="#EAB308"
                    online={online}
                />

            </View>

            {/* Thanh độ ẩm đất */}

            <View style={styles.card}>

                <View style={styles.progressHeader}>

                    <Sprout
                        size={22}
                        color={soilColor}
                    />

                    <Text style={styles.cardTitle}>
                        Độ ẩm đất
                    </Text>

                    <Text style={[
                        styles.percent,
                        { color: soilColor },
                    ]}>
                        {soilPercent === null
                            ? '--'
                            : `${soilPercent.toFixed(1)}%`}
                    </Text>

                </View>

                <View style={styles.progressTrack}>

                    <View style={[
                        styles.progressFill,
                        {
                            width: `${
                                soilPercent ?? 0
                            }%`,
                            backgroundColor: soilColor,
                        },
                    ]} />

                </View>

                <View style={styles.scale}>

                    <Text style={styles.smallText}>
                        0%
                    </Text>

                    <Text style={styles.smallText}>
                        30%
                    </Text>

                    <Text style={styles.smallText}>
                        60%
                    </Text>

                    <Text style={styles.smallText}>
                        100%
                    </Text>

                </View>

                <Text style={[
                    styles.description,
                    { color: soilColor },
                ]}>
                    {!online
                        ? 'Dữ liệu gần nhất trước khi mất kết nối'
                        : soilPercent === null
                        ? 'Chưa có dữ liệu'
                        : soilPercent < 15
                        ? 'Đất quá khô'
                        : soilPercent < 30
                        ? 'Dưới ngưỡng bật bơm'
                        : soilPercent < 60
                        ? 'Vùng duy trì trạng thái bơm'
                        : 'Đạt ngưỡng tắt bơm'}
                </Text>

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

            {pump && (
                <DeviceCard
                    title="Máy bơm nước"
                    value={pump.StateValue}
                    icon={Droplets}
                    online={online && pump.IsOnline}
                    pending={
                        pendingDevice === pump.DeviceId
                    }
                    disabled={
                        busy || !pump.IsControllable
                    }
                    onChange={value => {
                        void controlDevice(
                            pump,
                            value
                        );
                    }}
                />
            )}

            {light && (
                <DeviceCard
                    title="Đèn sân vườn"
                    value={light.StateValue}
                    icon={Lightbulb}
                    online={online && light.IsOnline}
                    pending={
                        pendingDevice === light.DeviceId
                    }
                    disabled={
                        busy || !light.IsControllable
                    }
                    onChange={value => {
                        void controlDevice(
                            light,
                            value
                        );
                    }}
                />
            )}

            {/* Quy tắc tự động */}

            <View style={styles.ruleBox}>

                <Text style={styles.ruleTitle}>
                    Quy tắc tưới cây tự động
                </Text>

                <Text style={styles.ruleText}>
                    • Dưới 15%: cảnh báo đất quá khô.
                </Text>

                <Text style={styles.ruleText}>
                    • Dưới 30%: bật máy bơm.
                </Text>

                <Text style={styles.ruleText}>
                    • Từ 30% đến dưới 60%:
                    giữ trạng thái máy bơm.
                </Text>

                <Text style={styles.ruleText}>
                    • Từ 60%: tắt máy bơm.
                </Text>

                <Text style={styles.ruleText}>
                    • Dưới 100 lux: bật đèn.
                </Text>

                <Text style={styles.ruleText}>
                    • Từ 100 lux: tắt đèn.
                </Text>

                <Text style={styles.ruleText}>
                    • Điều khiển thủ công máy bơm
                    hoặc đèn sẽ chuyển sang MANUAL.
                </Text>

            </View>

            <View style={styles.noteBox}>

                <Info
                    size={18}
                    color={COLORS.textSecondary}
                />

                <Text style={styles.noteText}>
                    Dữ liệu cảm biến được lấy từ SQL Server.
                    Trạng thái thực tế có thể thay đổi
                    trước khi dữ liệu được cập nhật.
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
        backgroundColor: COLORS.surface,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: 16,
        gap: 12,
    },

    progressHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },

    cardTitle: {
        flex: 1,
        fontSize: 15,
        fontWeight: '700',
        color: COLORS.text,
    },

    percent: {
        fontSize: 22,
        fontWeight: '800',
    },

    progressTrack: {
        height: 12,
        borderRadius: 10,
        backgroundColor: '#E2E8F0',
        overflow: 'hidden',
    },

    progressFill: {
        height: '100%',
        borderRadius: 10,
    },

    scale: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },

    smallText: {
        fontSize: 11,
        color: COLORS.textSecondary,
    },

    description: {
        fontSize: 13,
        fontWeight: '600',
    },

    ruleBox: {
        backgroundColor: '#F0FDF4',
        borderRadius: 18,
        padding: 18,
        gap: 10,
    },

    ruleTitle: {
        fontSize: 15,
        fontWeight: '700',
        color: '#15803D',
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
