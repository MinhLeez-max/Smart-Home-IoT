
import {
    View,
    Text,
    StyleSheet,
} from 'react-native';

import {
    SafeAreaView,
} from 'react-native-safe-area-context';

import { ChartColumn } from 'lucide-react-native';

import { COLORS } from '@/constants/theme';

export default function StatisticsScreen() {

    return (
        <SafeAreaView
            style={styles.container}
            edges={['top', 'left', 'right']}
        >

            <Text style={styles.title}>
                Thống kê
            </Text>

            <View style={styles.empty}>

                <ChartColumn
                    size={64}
                    color={COLORS.primary}
                />

                <Text style={styles.heading}>
                    Thống kê cảm biến
                </Text>

                <Text style={styles.description}>
                    Biểu đồ nhiệt độ, độ ẩm, ánh sáng
                    và độ ẩm đất sẽ được xây dựng
                    ở bài 9.11.
                </Text>

            </View>

        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        backgroundColor: COLORS.background,
    },

    title: {
        fontSize: 28,
        fontWeight: '800',
        color: COLORS.text,
    },

    empty: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 16,
    },

    heading: {
        fontSize: 20,
        fontWeight: '700',
        color: COLORS.text,
    },

    description: {
        color: COLORS.textSecondary,
        textAlign: 'center',
        lineHeight: 23,
    },
});
