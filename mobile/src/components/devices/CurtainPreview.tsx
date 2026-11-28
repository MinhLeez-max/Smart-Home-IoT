
import {
    View,
    Text,
    StyleSheet,
} from 'react-native';

import Svg, {
    Rect,
    Circle,
    Line,
    Polygon,
} from 'react-native-svg';

import { COLORS } from '@/constants/theme';

interface CurtainPreviewProps {
    open: boolean | null;
    lux: number | null;
    online: boolean;
}

export default function CurtainPreview({
    open,
    lux,
    online,
}: CurtainPreviewProps) {

    const isOpen = open === true;
    const isBright = lux !== null && lux >= 100;

    const curtainWidth = isOpen ? 38 : 110;

    const status = !online
        ? 'ESP32 ngoại tuyến'
        : open === null
        ? 'Chưa xác định trạng thái'
        : isOpen
        ? 'Rèm đang mở'
        : 'Rèm đang đóng';

    return (
        <View style={styles.card}>

            <Svg
                width="100%"
                height={210}
                viewBox="0 0 300 180"
            >

                {/* Khung cửa sổ */}
                <Rect
                    x={47}
                    y={13}
                    width={206}
                    height={148}
                    rx={4}
                    fill="#E2E8F0"
                    stroke="#64748B"
                    strokeWidth={4}
                />

                {/* Bầu trời */}
                <Rect
                    x={54}
                    y={20}
                    width={192}
                    height={134}
                    fill={
                        isBright
                            ? '#BAE6FD'
                            : '#334155'
                    }
                />

                {isBright ? (
                    <>
                        <Circle
                            cx={201}
                            cy={50}
                            r={19}
                            fill="#FACC15"
                        />

                        <Polygon
                            points="54,154 110,81 164,154"
                            fill="#86EFAC"
                        />

                        <Polygon
                            points="120,154 194,90 246,154"
                            fill="#4ADE80"
                        />
                    </>
                ) : (
                    <>
                        <Circle
                            cx={201}
                            cy={50}
                            r={17}
                            fill="#FEF3C7"
                        />

                        <Circle
                            cx={208}
                            cy={44}
                            r={17}
                            fill="#334155"
                        />

                        {[90, 135, 175, 225].map(
                            (x, index) => (
                                <Circle
                                    key={index}
                                    cx={x}
                                    cy={30 + index * 15}
                                    r={2}
                                    fill="#FFFFFF"
                                />
                            )
                        )}
                    </>
                )}

                {/* Thanh chia cửa */}
                <Line
                    x1={150}
                    y1={20}
                    x2={150}
                    y2={154}
                    stroke="#FFFFFF"
                    strokeWidth={5}
                />

                <Line
                    x1={54}
                    y1={87}
                    x2={246}
                    y2={87}
                    stroke="#FFFFFF"
                    strokeWidth={5}
                />

                {/* Thanh treo rèm */}
                <Rect
                    x={35}
                    y={8}
                    width={230}
                    height={7}
                    rx={3}
                    fill="#475569"
                />

                {/* Rèm bên trái */}
                <Rect
                    x={39}
                    y={15}
                    width={curtainWidth}
                    height={150}
                    rx={4}
                    fill="#9333EA"
                />

                {/* Rèm bên phải */}
                <Rect
                    x={261 - curtainWidth}
                    y={15}
                    width={curtainWidth}
                    height={150}
                    rx={4}
                    fill="#9333EA"
                />

                {/* Nếp gấp rèm */}
                {[0, 1, 2, 3, 4].map(index => {

                    const offset =
                        (index + 0.5)
                        * curtainWidth / 5;

                    return (
                        <ReactFragment
                            key={index}
                            left={39 + offset}
                            right={261 - offset}
                        />
                    );
                })}

            </Svg>

            <View style={styles.statusBox}>

                <View style={[
                    styles.dot,
                    {
                        backgroundColor: !online
                            ? COLORS.danger
                            : open === null
                            ? COLORS.textSecondary
                            : '#9333EA',
                    },
                ]} />

                <Text style={styles.status}>
                    {status}
                </Text>

            </View>

            <Text style={styles.description}>
                {lux === null
                    ? 'Chưa có dữ liệu ánh sáng'
                    : `Cường độ ánh sáng: ${lux} lux`}
            </Text>

        </View>
    );
}

function ReactFragment({
    left,
    right,
}: {
    left: number;
    right: number;
}) {
    return (
        <>
            <Line
                x1={left}
                y1={17}
                x2={left}
                y2={163}
                stroke="#6B21A8"
                strokeWidth={4}
                opacity={0.45}
            />

            <Line
                x1={right}
                y1={17}
                x2={right}
                y2={163}
                stroke="#6B21A8"
                strokeWidth={4}
                opacity={0.45}
            />
        </>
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

    statusBox: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },

    dot: {
        width: 9,
        height: 9,
        borderRadius: 5,
    },

    status: {
        fontSize: 16,
        fontWeight: '700',
        color: COLORS.text,
    },

    description: {
        fontSize: 12,
        color: COLORS.textSecondary,
    },
});
