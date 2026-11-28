
import {
    View,
    Text,
    StyleSheet,
} from 'react-native';

import Svg, {
    Rect,
    Circle,
    Ellipse,
    Path,
} from 'react-native-svg';

import {
    Droplets,
    Sprout,
    WifiOff,
} from 'lucide-react-native';

import { COLORS } from '@/constants/theme';

interface GardenPreviewProps {
    soilMoisture: number | null;
    lux: number | null;
    pump: boolean | null;
    light: boolean | null;
    online: boolean;
}

export default function GardenPreview({
    soilMoisture,
    lux,
    pump,
    light,
    online,
}: GardenPreviewProps) {

    const dry =
        soilMoisture !== null &&
        soilMoisture < 30;

    const veryDry =
        soilMoisture !== null &&
        soilMoisture < 15;

    const daytime =
        lux !== null && lux >= 100;

    const watering =
        online && pump === true;

    const lampOn =
        online && light === true;

    const status = !online
        ? 'ESP32 ngoại tuyến'
        : pump === null
        ? 'Chưa xác định trạng thái bơm'
        : watering
        ? 'Đang tưới cây'
        : 'Máy bơm đang tắt';

    const StatusIcon = !online
        ? WifiOff
        : watering
        ? Droplets
        : Sprout;

    const statusColor = !online
        ? COLORS.textSecondary
        : watering
        ? '#0284C7'
        : COLORS.success;

    return (
        <View style={styles.card}>

            <Svg
                width="100%"
                height={220}
                viewBox="0 0 300 190"
                opacity={online ? 1 : 0.5}
            >

                {/* Nền sân vườn */}

                <Rect
                    x={5}
                    y={5}
                    width={290}
                    height={180}
                    rx={14}
                    fill={daytime
                        ? '#F0FDF4'
                        : '#E2E8F0'}
                />

                {/* Mặt trời và mặt trăng */}

                {daytime ? (
                    <Circle
                        cx={250}
                        cy={35}
                        r={19}
                        fill="#FACC15"
                    />
                ) : (
                    <Path
                        d="M253 15 A20 20 0 1 0 270 45 A22 22 0 0 1 253 15"
                        fill="#94A3B8"
                    />
                )}

                {/* Bóng chậu cây */}

                <Ellipse
                    cx={150}
                    cy={171}
                    rx={90}
                    ry={9}
                    fill="#CBD5E1"
                    opacity={0.6}
                />

                {/* Chậu cây */}

                <Path
                    d="M89 111 H211 L194 168 H106 Z"
                    fill="#C2410C"
                />

                <Path
                    d="M97 125 H203 L194 168 H106 Z"
                    fill="#EA580C"
                />

                {/* Đất */}

                <Ellipse
                    cx={150}
                    cy={111}
                    rx={61}
                    ry={13}
                    fill={
                        soilMoisture === null
                            ? '#94A3B8'
                            : dry
                            ? '#B08968'
                            : '#78350F'
                    }
                />

                {/* Đất nứt khi quá khô */}

                {veryDry && (
                    <Path
                        d="M111 109 L126 115 L139 105 M160 111 L175 117 L188 107"
                        stroke="#78350F"
                        strokeWidth={2}
                        fill="none"
                    />
                )}

                {/* Thân cây */}

                <Path
                    d="M150 112 Q141 66 154 30"
                    stroke="#15803D"
                    strokeWidth={5}
                    fill="none"
                />

                {/* Lá cây */}

                <Path
                    d="M148 80 Q97 80 101 43 Q143 41 148 80 Z"
                    fill="#22C55E"
                />

                <Path
                    d="M150 61 Q155 22 194 27 Q191 65 150 61 Z"
                    fill="#16A34A"
                />

                <Path
                    d="M150 98 Q163 64 199 73 Q187 104 150 98 Z"
                    fill="#4ADE80"
                />

                {/* Vòi nước */}

                <Path
                    d="M21 39 H65 V58"
                    stroke="#64748B"
                    strokeWidth={10}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                />

                {/* Nước chảy khi bật bơm */}

                {watering &&
                    Array.from({ length: 5 }).map(
                        (_, index) => (
                            <Path
                                key={index}
                                d={
                                    `M${65 + index * 10} ${
                                        67 + index * 7
                                    } q-6 9 0 14 q6 -5 0 -14`
                                }
                                fill="#38BDF8"
                            />
                        )
                    )}

                {/* Đèn sân vườn */}

                <Path
                    d="M262 158 V100 H244"
                    stroke="#64748B"
                    strokeWidth={5}
                    strokeLinecap="round"
                    fill="none"
                />

                {lampOn && (
                    <Path
                        d="M236 111 L214 158 H270 L252 111 Z"
                        fill="#FDE047"
                        opacity={0.35}
                    />
                )}

                <Rect
                    x={232}
                    y={98}
                    width={24}
                    height={13}
                    rx={4}
                    fill={lampOn
                        ? '#FACC15'
                        : '#94A3B8'}
                />

            </Svg>

            <View style={styles.statusRow}>

                <StatusIcon
                    size={23}
                    color={statusColor}
                />

                <Text style={[
                    styles.status,
                    { color: statusColor },
                ]}>
                    {status}
                </Text>

            </View>

            <Text style={styles.description}>
                Minh họa trạng thái hệ thống sân vườn
            </Text>

        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: COLORS.surface,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: 16,
        alignItems: 'center',
        gap: 10,
    },

    statusRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },

    status: {
        fontSize: 17,
        fontWeight: '700',
    },

    description: {
        fontSize: 12,
        color: COLORS.textSecondary,
        textAlign: 'center',
    },
});
