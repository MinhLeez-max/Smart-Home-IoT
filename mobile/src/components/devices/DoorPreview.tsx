
import {
    View,
    Text,
    StyleSheet,
} from 'react-native';

import Svg, {
    Rect,
    Circle,
    Polygon,
} from 'react-native-svg';

import {
    Lock,
    LockOpen,
    HelpCircle,
} from 'lucide-react-native';

import { COLORS } from '@/constants/theme';

interface DoorPreviewProps {
    locked: boolean | null;
    online: boolean;
}

export default function DoorPreview({
    locked,
    online,
}: DoorPreviewProps) {

    const known = online && locked !== null;

    const Icon = !known
        ? HelpCircle
        : locked
        ? Lock
        : LockOpen;

    const color = !known
        ? COLORS.textSecondary
        : locked
        ? COLORS.success
        : '#EA580C';

    const status = !online
        ? 'ESP32 ngoại tuyến'
        : locked === null
        ? 'Chưa xác định trạng thái'
        : locked
        ? 'Cửa đã khóa'
        : 'Cửa đã mở khóa';

    return (
        <View style={styles.card}>

            <Svg
                width="100%"
                height={230}
                viewBox="0 0 280 210"
                opacity={known ? 1 : 0.45}
            >

                {/* Khung cửa */}

                <Rect
                    x={72}
                    y={12}
                    width={120}
                    height={187}
                    rx={5}
                    fill="#475569"
                />

                <Rect
                    x={81}
                    y={21}
                    width={102}
                    height={169}
                    fill="#1E293B"
                />

                {/* Cửa đã khóa */}

                {locked === true && (
                    <>
                        <Rect
                            x={81}
                            y={21}
                            width={102}
                            height={169}
                            fill="#A16207"
                        />

                        <Rect
                            x={93}
                            y={34}
                            width={78}
                            height={65}
                            rx={3}
                            fill="#CA8A04"
                            stroke="#854D0E"
                            strokeWidth={2}
                        />

                        <Rect
                            x={93}
                            y={116}
                            width={78}
                            height={62}
                            rx={3}
                            fill="#CA8A04"
                            stroke="#854D0E"
                            strokeWidth={2}
                        />

                        <Circle
                            cx={166}
                            cy={108}
                            r={5}
                            fill="#FDE68A"
                        />
                    </>
                )}

                {/* Cửa mở khóa */}

                {locked === false && (
                    <>
                        <Polygon
                            points="81,21 145,3 145,206 81,190"
                            fill="#A16207"
                            stroke="#854D0E"
                            strokeWidth={2}
                        />

                        <Polygon
                            points="91,35 134,23 134,93 91,98"
                            fill="#CA8A04"
                        />

                        <Polygon
                            points="91,117 134,120 134,187 91,175"
                            fill="#CA8A04"
                        />

                        <Circle
                            cx={133}
                            cy={110}
                            r={4}
                            fill="#FDE68A"
                        />
                    </>
                )}

                {/* Bàn phím Keypad */}

                <Rect
                    x={210}
                    y={75}
                    width={43}
                    height={64}
                    rx={5}
                    fill="#334155"
                />

                <Rect
                    x={216}
                    y={81}
                    width={31}
                    height={12}
                    rx={2}
                    fill="#86EFAC"
                />

                {Array.from({ length: 16 }).map(
                    (_, index) => (
                        <Rect
                            key={index}
                            x={216 + (index % 4) * 8}
                            y={100 + Math.floor(index / 4) * 8}
                            width={5}
                            height={6}
                            rx={1}
                            fill="#CBD5E1"
                        />
                    )
                )}

            </Svg>

            <View style={styles.statusRow}>

                <Icon
                    size={25}
                    color={color}
                />

                <Text style={[
                    styles.status,
                    { color },
                ]}>
                    {status}
                </Text>

            </View>

            <Text style={styles.description}>
                Trạng thái khóa do ESP32 báo về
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
        fontSize: 19,
        fontWeight: '800',
    },

    description: {
        fontSize: 12,
        color: COLORS.textSecondary,
    },
});
