import { TimeRange } from '@/types/smarthome.types';

export const TIME_RANGES: readonly { value: TimeRange; label: string }[] = [
    { value: '1h', label: '1 giờ' },
    { value: '24h', label: '24 giờ' },
    { value: '7d', label: '7 ngày' },
    { value: '30d', label: '30 ngày' },
];
