import { useCallback, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Line, Polyline } from 'react-native-svg';
import FilterOptions from '@/components/ui/FilterOptions';
import AppButton from '@/components/ui/AppButton';
import ErrorMessage from '@/components/ui/ErrorMessage';
import { COLORS, PANEL, SCREEN_CONTENT } from '@/constants/theme';
import PageHeader from '@/components/ui/PageHeader';
import { TIME_RANGES } from '@/constants/timeRanges';
import { useScreenQuery } from '@/hooks/useScreenQuery';
import { roomService } from '@/services/room.service';
import { statisticsService } from '@/services/statistics.service';
import { SensorStatistics, TimeRange } from '@/types/smarthome.types';

const format = (value: number | null) => value?.toLocaleString('vi-VN', { maximumFractionDigits: 2 }) ?? '—';
const dateLabel = (value: string) => new Date(value).toLocaleString('vi-VN', {
    day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit',
});

function SensorChart({ data }: { data: SensorStatistics }) {
    const points = data.chart.flatMap(point => point.AverageValue === null ? [] : [{
        time: new Date(point.BucketTime).getTime(), value: point.AverageValue,
    }]);
    if (!points.length) return <Text style={styles.secondary}>Chưa có dữ liệu trong khoảng thời gian này.</Text>;

    const values = points.map(point => point.value);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const from = new Date(data.from).getTime();
    const to = new Date(data.to).getTime();
    const coords = points.map(point => ({
        time: point.time,
        x: 12 + 296 * Math.max(0, Math.min(1, (point.time - from) / Math.max(1, to - from))),
        y: max === min ? 72 : 132 - 120 * (point.value - min) / (max - min),
    }));
    const segments: typeof coords[] = [];
    for (const point of coords) {
        const segment = segments.at(-1);
        const previous = segment?.at(-1);
        if (segment && previous && point.time - previous.time <= data.bucketMinutes * 90000) {
            segment.push(point);
        } else {
            segments.push([point]);
        }
    }

    return (
        <View accessible accessibilityLabel={`Biểu đồ trung bình, thấp nhất ${format(min)}, cao nhất ${format(max)}`}>
            <Text style={styles.secondary}>{format(max)} {data.sensor.Unit}</Text>
            <Svg width="100%" height={145} viewBox="0 0 320 144">
                {[12, 72, 132].map(y => <Line key={y} x1="12" y1={y} x2="308" y2={y} stroke={COLORS.border} />)}
                {segments.map(segment => {
                    const first = segment[0];
                    if (segment.length === 1) {
                        return <Circle key={first.time} cx={first.x} cy={first.y} r={3} fill={COLORS.primary} />;
                    }
                    return <Polyline key={first.time} points={segment.map(point => point.x + ',' + point.y).join(' ')}
                        fill="none" stroke={COLORS.primary} strokeWidth={2.5} strokeLinejoin="round" />;
                })}
            </Svg>
            <Text style={styles.secondary}>{format(min)} {data.sensor.Unit}</Text>
            <View style={styles.axis}>
                <Text style={styles.secondary}>{dateLabel(data.from)}</Text>
                <Text style={styles.secondary}>{dateLabel(data.to)}</Text>
            </View>
        </View>
    );
}

export default function StatisticsScreen() {
    const [roomId, setRoomId] = useState<number>();
    const [sensorId, setSensorId] = useState<number>();
    const [range, setRange] = useState<TimeRange>('24h');
    const overview = useScreenQuery(statisticsService.getOverview);
    const rooms = useScreenQuery(roomService.getRooms);
    const selectedRoom = roomId ?? rooms.data?.[0]?.RoomId;
    const loadSensors = useCallback(() => selectedRoom === undefined
        ? Promise.resolve([]) : roomService.getRoomSensors(selectedRoom), [selectedRoom]);
    const sensors = useScreenQuery(loadSensors);
    const selectedSensor = sensorId ?? sensors.data?.[0]?.SensorId;
    const loadStatistics = useCallback(() => selectedSensor === undefined
        ? Promise.resolve(null) : statisticsService.getSensorStatistics(selectedSensor, range), [selectedSensor, range]);
    const statistics = useScreenQuery(loadStatistics);

    const refresh = () => {
        overview.reload();
        rooms.reload();
        sensors.reload();
        statistics.reload();
    };

    const readings = statistics.data;
    const { data: totals } = overview;
    const error = overview.error ?? rooms.error ?? sensors.error ?? statistics.error;

    return (
        <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
            <ScrollView contentContainerStyle={styles.content} refreshControl={
                <RefreshControl refreshing={overview.loading || rooms.loading} onRefresh={refresh} />
            }>
                <PageHeader title="Thống kê" subtitle="Theo dõi số đo và hoạt động trong nhà" />
                <ErrorMessage message={error} />
                {!!error && <AppButton title="Thử lại" variant="outline" onPress={refresh} />}
                {totals && <View style={styles.metrics}>
                    {[
                        ['Mạch trực tuyến', `${totals.OnlineControllers}/${totals.TotalControllers}`],
                        ['Thiết bị đang hoạt động', totals.ActiveAppliances],
                        ['Thao tác thiết bị · 24 giờ', totals.DeviceActions24h],
                        ['Sự kiện ra vào · 24 giờ', totals.AccessEvents24h],
                    ].map(([label, value]) => (
                        <View key={label} style={styles.metric}>
                            <Text style={styles.value}>{value}</Text>
                            <Text style={styles.secondary}>{label}</Text>
                        </View>
                    ))}
                </View>}
                {!!rooms.data?.length && <View style={styles.filters}>
                <FilterOptions label="Phòng" value={selectedRoom ?? 0}
                    options={rooms.data.map(room => ({ value: room.RoomId, label: room.RoomName }))}
                    onChange={id => { setRoomId(id); setSensorId(undefined); }} />
                {!!sensors.data?.length && <FilterOptions label="Cảm biến" value={selectedSensor ?? 0}
                    options={sensors.data.map(sensor => ({ value: sensor.SensorId, label: sensor.SensorName }))}
                    onChange={setSensorId} />}
                {selectedSensor !== undefined && <FilterOptions label="Khoảng thời gian" value={range}
                    options={TIME_RANGES} onChange={setRange} />}
                </View>}
                {selectedRoom !== undefined && sensors.loading && <ActivityIndicator color={COLORS.primary} />}
                {selectedSensor !== undefined && statistics.loading && <ActivityIndicator color={COLORS.primary} />}
                {rooms.data?.length === 0 && <Text style={styles.secondary}>Chưa có phòng.</Text>}
                {selectedRoom !== undefined && sensors.data?.length === 0 && <Text style={styles.secondary}>Phòng này chưa có cảm biến.</Text>}
                {readings && <View style={styles.card}>
                    <Text style={styles.heading}>{readings.sensor.SensorName} · {readings.sensor.RoomName}</Text>
                    <Text style={styles.secondary}>{readings.summary.TotalReadings} bản ghi · Trung bình {format(readings.summary.AverageValue)} {readings.sensor.Unit}</Text>
                    <Text style={styles.secondary}>Thấp nhất {format(readings.summary.MinValue)} · Cao nhất {format(readings.summary.MaxValue)} {readings.sensor.Unit}</Text>
                    <SensorChart data={readings} />
                </View>}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: COLORS.background },
    content: SCREEN_CONTENT,
    filters: { ...PANEL, padding: 14, gap: 13 },
    heading: { fontSize: 17, fontWeight: '700', color: COLORS.text },
    secondary: { color: COLORS.textSecondary, fontSize: 13 },
    metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
    metric: { minWidth: '45%', flexGrow: 1, flexBasis: '45%', ...PANEL, padding: 14, gap: 5 },
    value: { fontSize: 23, fontWeight: '800', color: COLORS.primaryDark },
    card: { ...PANEL, padding: 16, gap: 10 },
    axis: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
});
