
import axios from 'axios';

export function getErrorMessage(
    error: unknown
): string {

    if (axios.isAxiosError(error)) {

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
