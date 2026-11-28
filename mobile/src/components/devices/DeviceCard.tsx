
import {
    View,
    Text,
    Switch,
    StyleSheet,
    ActivityIndicator,
} from 'react-native';

import type { LucideIcon } from 'lucide-react-native';

import { COLORS } from '@/constants/theme';

interface DeviceCardProps {
    title: string;
    value: boolean | null;
    icon: LucideIcon;
    online: boolean;
    pending?: boolean;
    disabled?: boolean;
    onLabel?: string;
    offLabel?: string;
    onChange: (value: boolean) => void;
}

export default function DeviceCard({
    title,
    value,
    icon: Icon,
    online,
    pending = false,
    disabled = false,
    onLabel = 'Đang bật',
    offLabel = 'Đang tắt',
    onChange,
}: DeviceCardProps) {

    const active = value === true;

    const status = !online
        ? 'Ngoại tuyến'
        : pending
        ? 'Đang chờ phản hồi...'
        : value === null
        ? 'Chưa xác định'
        : active
        ? onLabel
        : offLabel;

    return (
        <View style={styles.card}>

            <View style={[
                styles.iconBox,
                {
                    backgroundColor: active
                        ? '#DBEAFE'
                        : '#F1F5F9',
                },
            ]}>
                <Icon
                    size={26}
                    color={active
                        ? COLORS.primary
                        : '#94A3B8'}
                />
            </View>

            <View style={styles.info}>

                <Text style={styles.title}>
                    {title}
                </Text>

                <Text style={[
                    styles.status,
                    {
                        color: !online
                            ? COLORS.danger
                            : active
                            ? COLORS.success
                            : COLORS.textSecondary,
                    },
                ]}>
                    {status}
                </Text>

            </View>

            {pending ? (
                <ActivityIndicator
                    color={COLORS.primary}
                />
            ) : (
                <Switch
                    value={active}
                    disabled={
                        disabled
                        || !online
                        || value === null
                    }
                    onValueChange={onChange}
                    trackColor={{
                        false: '#CBD5E1',
                        true: COLORS.primary,
                    }}
                    thumbColor="#FFFFFF"
                />
            )}

        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderRadius: 18,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        gap: 12,
    },

    iconBox: {
        width: 50,
        height: 50,
        borderRadius: 15,
        alignItems: 'center',
        justifyContent: 'center',
    },

    info: {
        flex: 1,
        gap: 6,
    },

    title: {
        fontSize: 14,
        fontWeight: '700',
        color: COLORS.text,
    },

    status: {
        fontSize: 12,
    },
});
