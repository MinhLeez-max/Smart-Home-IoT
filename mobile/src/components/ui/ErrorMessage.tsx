
import {
    View,
    Text,
    StyleSheet,
} from 'react-native';

import { AlertCircle } from 'lucide-react-native';

import { COLORS } from '@/constants/theme';

interface ErrorMessageProps {
    message?: string | null;
}

export default function ErrorMessage({
    message,
}: ErrorMessageProps) {

    if (!message) return null;

    return (
        <View
            style={styles.container}
            accessibilityRole="alert"
        >
            <AlertCircle
                size={20}
                color={COLORS.danger}
            />

            <Text style={styles.message}>
                {message}
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.dangerLight,
        borderRadius: 12,
        padding: 14,
        gap: 10,
    },

    message: {
        flex: 1,
        color: COLORS.danger,
        fontSize: 13,
        lineHeight: 20,
    },
});
