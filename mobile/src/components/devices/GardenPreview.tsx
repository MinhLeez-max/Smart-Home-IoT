import { Droplets, Sprout, WifiOff } from 'lucide-react-native';
import EquipmentPreview from './EquipmentPreview';

export default function GardenPreview({ soilMoisture, lux, pump, light, online }: {
    soilMoisture: number | null;
    lux: number | null;
    pump: boolean | null;
    light: boolean | null;
    online: boolean;
}) {
    return <EquipmentPreview title="Tưới và chiếu sáng sân vườn"
        status={!online ? 'Bộ điều khiển ngoại tuyến' : pump === null ? 'Chưa có trạng thái bơm'
            : pump ? 'Máy bơm đang bật' : 'Máy bơm đang tắt'}
        icon={!online ? WifiOff : pump ? Droplets : Sprout}
        tone={online && pump ? 'active' : 'neutral'}
        metrics={[
            { label: online ? 'Độ ẩm đất' : 'Độ ẩm lần cuối', value: soilMoisture === null ? '—'
                : `${soilMoisture.toLocaleString('vi-VN', { maximumFractionDigits: 1 })}%` },
            { label: online ? 'Ánh sáng' : 'Ánh sáng lần cuối', value: lux === null ? '—'
                : `${lux.toLocaleString('vi-VN', { maximumFractionDigits: 1 })} lux` },
            { label: 'Đèn', value: !online || light === null ? '—' : light ? 'Đang bật' : 'Đang tắt' },
        ]} />;
}
