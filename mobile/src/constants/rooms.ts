
import {
    Sofa,
    BedDouble,
    CookingPot,
    ShieldCheck,
    Sprout,
    type LucideIcon,
} from 'lucide-react-native';

import type {
    RoomCode,
} from '@/types/smarthome.types';

interface RoomConfig {
    icon: LucideIcon;
    color: string;
    background: string;
    description: string;
}

export const ROOM_CONFIG: Record<
    RoomCode,
    RoomConfig
> = {
    livingroom: {
        icon: Sofa,
        color: '#2563EB',
        background: '#DBEAFE',
        description: 'Đèn, quạt và cảm biến chuyển động',
    },

    bedroom: {
        icon: BedDouble,
        color: '#9333EA',
        background: '#F3E8FF',
        description: 'Đèn, rèm cửa và ánh sáng',
    },

    kitchen: {
        icon: CookingPot,
        color: '#EA580C',
        background: '#FFEDD5',
        description: 'Nhiệt độ và cảnh báo khí gas',
    },

    security: {
        icon: ShieldCheck,
        color: '#DC2626',
        background: '#FEE2E2',
        description: 'Khóa cửa và hệ thống an ninh',
    },

    garden: {
        icon: Sprout,
        color: '#16A34A',
        background: '#DCFCE7',
        description: 'Tưới cây và độ ẩm đất',
    },
};
