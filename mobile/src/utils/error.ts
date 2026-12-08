
import { isAxiosError } from 'axios';

const ROOM_CONTROL_MESSAGES: Record<string, string> = {
    'MQTT broker is disconnected': 'Máy chủ đang mất kết nối với các phòng.',
    'MQTT client is disconnected': 'Không thể kết nối với mạch điều khiển.',
    'ESP32 is offline or unavailable': 'Mạch điều khiển của phòng đang ngoại tuyến.',
    'ESP32 connection is stale': 'Phòng chưa gửi trạng thái mới. Hãy đợi thiết bị kết nối lại.',
    'Failed to publish command': 'Chưa gửi được lệnh điều khiển. Vui lòng thử lại.',
    'Cannot turn off fan during an alert or unknown safety state':
        'Chưa thể tắt quạt thông gió khi nhà bếp đang có cảnh báo hoặc chưa xác nhận an toàn.',
    'Security controller does not support AUTO/MANUAL': 'Khu vực cửa và an ninh không hỗ trợ chế độ tự động hoặc thủ công.',
    'Unsupported device': 'Thiết bị này không hỗ trợ thao tác đã chọn.',
    'Device cannot be controlled': 'Thiết bị này không hỗ trợ điều khiển từ xa.',
    'Invalid device ID': 'Không nhận diện được thiết bị.',
    'Invalid controller ID': 'Không nhận diện được mạch điều khiển của phòng.',
    'Mode must be AUTO or MANUAL': 'Hãy chọn chế độ tự động hoặc thủ công.',
    'Value must be true or false': 'Hãy chọn trạng thái bật hoặc tắt.',
};

export function getErrorMessage(
    error: unknown
): string {

    if (isAxiosError(error)) {

        if (
            error.code === 'ECONNABORTED'
            || error.code === 'ETIMEDOUT'
        ) {
            return 'Kết nối quá thời gian chờ';
        }

        if (!error.response) {
            return 'Không thể kết nối máy chủ';
        }

        const status = error.response.status;

        const message = error.response.data?.message;
        if (typeof message === 'string' && Object.hasOwn(ROOM_CONTROL_MESSAGES, message)) {
            return ROOM_CONTROL_MESSAGES[message];
        }

        switch (status) {

            case 400:
                return message
                    || 'Dữ liệu không hợp lệ';

            case 401:
                return 'Thông tin đăng nhập hoặc phiên đăng nhập không hợp lệ';

            case 403:
                return 'Bạn không có quyền thực hiện';

            case 404:
                return 'Không tìm thấy dữ liệu';

            case 409:
                return message
                    || 'Dữ liệu bị xung đột';

            case 429:
                return 'Quá nhiều yêu cầu. Vui lòng thử lại sau';

            case 503:
                return 'Hệ thống hoặc thiết bị chưa sẵn sàng';

            default:
                return status >= 500
                    ? 'Máy chủ đang gặp sự cố'
                    : message || 'Đã xảy ra lỗi';
        }
    }

    if (error instanceof Error) {
        return error.message;
    }

    return 'Đã xảy ra lỗi không xác định';
}
