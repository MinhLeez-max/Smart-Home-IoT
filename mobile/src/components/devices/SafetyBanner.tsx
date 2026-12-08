
import {
    View,
    Text,
    StyleSheet,
} from 'react-native';

import {
    ShieldCheck,
    TriangleAlert,
    WifiOff,
    Info,
} from 'lucide-react-native';

type SafetyStatus =
    | 'normal'
    | 'warning'
    | 'danger'
    | 'offline'
    | 'unknown';

interface SafetyBannerProps {
    status: SafetyStatus;
    title: string;
    message: string;
}

const CONFIG = {
    normal: {
        background: '#DCFCE7',
        border: '#BBF7D0',
        color: '#15803D',
        icon: ShieldCheck,
    },

    warning: {
        background: '#FEF3C7',
        border: '#FDE68A',
        color: '#B45309',
        icon: TriangleAlert,
    },

    danger: {
        background: '#FEE2E2',
        border: '#FECACA',
        color: '#DC2626',
        icon: TriangleAlert,
    },

    offline: {
        background: '#F1F5F9',
        border: '#CBD5E1',
        color: '#64748B',
        icon: WifiOff,
    },

    unknown: {
        background: '#F1F5F9',
        border: '#CBD5E1',
        color: '#64748B',
        icon: Info,
    },
};

export default function SafetyBanner({
    status,
    title,
    message,
}: SafetyBannerProps) {

    const config = CONFIG[status];
    const Icon = config.icon;

    return (
        <View accessibilityRole={status === 'danger' ? 'alert' : undefined} style={[
            styles.container,
            {
                backgroundColor: config.background,
                borderColor: config.border,
            },
        ]}>

            <Icon
                size={22}
                color={config.color}
            />

            <View style={styles.info}>

                <Text style={[
                    styles.title,
                    { color: config.color },
                ]}>
                    {title}
                </Text>

                <Text style={[
                    styles.message,
                    { color: config.color },
                ]}>
                    {message}
                </Text>

            </View>

        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        borderWidth: 1,
        borderRadius: 18,
        padding: 13,
        gap: 12,
    },

    info: {
        flex: 1,
        gap: 6,
    },

    title: {
        fontSize: 15,
        fontWeight: '800',
    },

    message: {
        fontSize: 12,
        lineHeight: 19,
    },
});
