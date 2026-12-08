import { Lock, LockOpen, WifiOff } from 'lucide-react-native';
import EquipmentPreview from './EquipmentPreview';

export default function DoorPreview({ locked, online }: { locked: boolean | null; online: boolean }) {
    return <EquipmentPreview title="Trạng thái khóa cửa"
        status={!online ? 'Bộ điều khiển ngoại tuyến' : locked === null ? 'Chưa có xác nhận'
            : locked ? 'Đã khóa' : 'Đã mở khóa'}
        icon={!online ? WifiOff : locked === false ? LockOpen : Lock}
        tone={online && locked !== null ? locked ? 'active' : 'attention' : 'neutral'} />;
}
