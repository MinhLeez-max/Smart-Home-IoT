
import {
    View,
    Text,
    StyleSheet,
} from 'react-native';

import {
    SafeAreaView,
} from 'react-native-safe-area-context';

import { BellRing } from 'lucide-react-native';

import { COLORS } from '@/constants/theme';

export default function AlertsScreen() {

    return (
        <SafeAreaView
            style={styles.container}
            edges={['top', 'left', 'right']}
        >

            <Text style={styles.title}>
                Cảnh báo
            </Text>

            <View style={styles.empty}>

                <BellRing
                    size={64}
                    color={COLORS.primary}
                />

                <Text style={styles.heading}>
                    Trung tâm cảnh báo
                </Text>

                <Text style={styles.description}>
                    Danh sách cảnh báo khí gas,
                    nhiệt độ cao, xâm nhập và đất khô
                    sẽ được hoàn thiện ở bài 9.12.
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
        textAlign: 'center',
        lineHeight: 23,
        color: COLORS.textSecondary,
    },
});
