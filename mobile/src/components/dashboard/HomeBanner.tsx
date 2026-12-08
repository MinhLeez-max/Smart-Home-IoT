import { Image, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Circle, Wifi } from 'lucide-react-native';
import { COLORS } from '@/constants/theme';

export default function HomeBanner({ online, total }: { online: number; total: number }) {
    const offline = Math.max(0, total - online);
    const status = total === 0 ? 'Chưa có bộ điều khiển'
        : offline === 0 ? 'Tất cả bộ điều khiển đã kết nối' : `${offline} bộ điều khiển ngoại tuyến`;

    return (
        <View style={styles.cover}>
            <Image accessible={false} source={require('../../../assets/images/home-interior.jpg')}
                style={styles.photo} resizeMode="cover" />
            <LinearGradient colors={['rgba(9,27,23,0.96)', 'rgba(9,27,23,0.76)', 'rgba(9,27,23,0.12)']}
                start={{ x: 0, y: 0.45 }} end={{ x: 1, y: 0.5 }} style={styles.content}>
                <View style={styles.label}>
                    <Wifi size={15} color="#C5E9D7" />
                    <Text style={styles.labelText}>Kết nối</Text>
                </View>
                <View>
                    <Text style={styles.value}>{online}<Text style={styles.total}> / {total}</Text></Text>
                    <Text style={styles.caption}>Bộ điều khiển trực tuyến</Text>
                </View>
                <View style={styles.status}>
                    <Circle size={8} fill={offline > 0 ? '#F6C781' : '#80DCAD'} color={offline > 0 ? '#F6C781' : '#80DCAD'} />
                    <Text style={styles.statusText}>{status}</Text>
                </View>
            </LinearGradient>
        </View>
    );
}

const styles = StyleSheet.create({
    photo: { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' },
    cover: { overflow: 'hidden', borderRadius: 24, backgroundColor: COLORS.deep },
    content: { padding: 20, gap: 17, minHeight: 210, justifyContent: 'space-between', alignItems: 'flex-start' },
    label: { flexDirection: 'row', alignItems: 'center', gap: 7 },
    labelText: { color: '#D9ECE2', fontSize: 13, fontWeight: '700' },
    value: { color: COLORS.white, fontSize: 43, lineHeight: 48, letterSpacing: -1.5, fontWeight: '800', fontVariant: ['tabular-nums'] },
    total: { color: '#C5DAD0', fontSize: 25, fontWeight: '600' },
    caption: { color: '#E1F0E8', fontSize: 13 },
    status: { backgroundColor: 'rgba(8,29,23,0.64)', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 7, flexDirection: 'row', gap: 7, alignItems: 'center' },
    statusText: { color: COLORS.white, fontSize: 12, fontWeight: '600', flexShrink: 1 },
});
