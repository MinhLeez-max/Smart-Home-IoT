
import {
    View,
    Text,
    Switch,
    StyleSheet,
    ActivityIndicator,
} from 'react-native';

import type { LucideIcon } from 'lucide-react-native';

import { COLORS, PANEL } from '@/constants/theme';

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
    const highlighted = online && active;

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
                    backgroundColor: highlighted ? COLORS.primaryLight : COLORS.subtle,
                },
            ]}>
                <Icon
                    size={26}
                    color={highlighted ? COLORS.primaryDark : COLORS.textSecondary}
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
                    accessibilityLabel={title}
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
        ...PANEL,
        gap: 12,
    },

    iconBox: {
        width: 44,
        height: 44,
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
