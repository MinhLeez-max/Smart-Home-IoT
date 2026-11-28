
import {
    View,
    Text,
    StyleSheet,
} from 'react-native';

import { House, Wifi } from 'lucide-react-native';

import { LinearGradient } from 'expo-linear-gradient';

interface HomeBannerProps {
    online: number;
    total: number;
}

export default function HomeBanner({
    online,
    total,
}: HomeBannerProps) {

    const percent = total > 0
        ? Math.min(100, Math.max(0, online / total * 100))
        : 0;

    const allOnline =
        total > 0 && online === total;

    return (
        <LinearGradient
            colors={['#2563EB', '#1D4ED8']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.container}
        >

            <View style={styles.header}>

                <View style={styles.headerText}>

                    <Text style={styles.label}>
                        HỆ THỐNG SMART HOME
                    </Text>

                    <Text style={styles.title}>
                        Ngôi nhà của tôi
                    </Text>

                </View>

                <View style={styles.iconContainer}>
                    <House size={30} color="#FFFFFF" />
                </View>

            </View>

            <View style={styles.connection}>

                <Wifi size={24} color="#FFFFFF" />

                <Text style={styles.value}>
                    {online}/{total}
                </Text>

                <Text style={styles.online}>
                    Online
                </Text>

            </View>

            <View style={styles.progressTrack}>

                <View
                    style={[
                        styles.progressFill,
                        { width: `${percent}%` },
                    ]}
                />

            </View>

            <Text style={styles.description}>
                {allOnline
                    ? 'Tất cả bộ điều khiển đang hoạt động'
                    : total === 0
                    ? 'Chưa có bộ điều khiển'
                    : `${Math.max(0, total - online)} bộ điều khiển đang ngoại tuyến`}
            </Text>

        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: {
        borderRadius: 24,
        padding: 22,
        gap: 16,
    },

    header: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },

    headerText: {
        flex: 1,
        gap: 6,
    },

    label: {
        color: '#BFDBFE',
        fontSize: 10,
        fontWeight: '700',
        letterSpacing: 1,
    },

    title: {
        color: '#FFFFFF',
        fontSize: 21,
        fontWeight: '700',
    },

    iconContainer: {
        width: 54,
        height: 54,
        borderRadius: 16,
        backgroundColor: '#FFFFFF25',
        alignItems: 'center',
        justifyContent: 'center',
    },

    connection: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },

    value: {
        fontSize: 36,
        fontWeight: '800',
        color: '#FFFFFF',
    },

    online: {
        fontSize: 16,
        color: '#DBEAFE',
    },

    progressTrack: {
        height: 7,
        backgroundColor: '#FFFFFF30',
        borderRadius: 10,
        overflow: 'hidden',
    },

    progressFill: {
        height: '100%',
        backgroundColor: '#FFFFFF',
        borderRadius: 10,
    },

    description: {
        fontSize: 12,
        color: '#DBEAFE',
    },
});
