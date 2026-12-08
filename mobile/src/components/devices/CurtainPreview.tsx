import { Blinds, WifiOff } from 'lucide-react-native';
import EquipmentPreview from './EquipmentPreview';

export default function CurtainPreview({ open, lux, online }: {
    open: boolean | null;
    lux: number | null;
    online: boolean;
}) {
    return <EquipmentPreview title="Rèm cửa" icon={online ? Blinds : WifiOff}
        status={!online ? 'Bộ điều khiển ngoại tuyến' : open === null ? 'Chưa có xác nhận' : open ? 'Rèm đang mở' : 'Rèm đang đóng'}
        tone={online && open === true ? 'active' : 'neutral'}
        metrics={[{
            label: online ? 'Ánh sáng' : 'Ánh sáng ghi nhận lần cuối',
            value: lux === null ? '—' : `${lux.toLocaleString('vi-VN', { maximumFractionDigits: 1 })} lux`,
        }]} />;
}
