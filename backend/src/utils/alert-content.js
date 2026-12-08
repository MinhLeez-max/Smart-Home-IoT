const roomNames = {
    livingroom: 'Phòng khách',
    bedroom: 'Phòng ngủ',
    kitchen: 'Nhà bếp',
    security: 'Cửa và an ninh',
    garden: 'Sân vườn',
};

const alertContent = {
    GAS_LEAK: ['Phát hiện rò rỉ khí gas', 'Cảm biến phát hiện khí gas. Hãy kiểm tra khu vực nhà bếp.'],
    HIGH_TEMPERATURE: ['Nhiệt độ quá cao', 'Nhiệt độ đã vượt ngưỡng cảnh báo. Hãy kiểm tra nhiệt độ trong phòng.'],
    LOW_TEMPERATURE: ['Nhiệt độ quá thấp', 'Nhiệt độ đã giảm xuống dưới ngưỡng cảnh báo.'],
    HIGH_HUMIDITY: ['Độ ẩm quá cao', 'Độ ẩm không khí đã vượt ngưỡng cảnh báo.'],
    LOW_HUMIDITY: ['Độ ẩm quá thấp', 'Độ ẩm không khí đã giảm xuống dưới ngưỡng cảnh báo.'],
    INTRUSION: ['Phát hiện xâm nhập', 'Hệ thống an ninh phát hiện chuyển động khi đang bật chế độ bảo vệ.'],
    MOTION_DETECTED: ['Phát hiện chuyển động', 'Cảm biến vừa phát hiện chuyển động.'],
    DRY_SOIL: ['Đất quá khô', 'Độ ẩm đất đã giảm xuống dưới ngưỡng. Hãy kiểm tra hệ thống tưới.'],
    SOIL_DRY: ['Đất quá khô', 'Độ ẩm đất đã giảm xuống dưới ngưỡng. Hãy kiểm tra hệ thống tưới.'],
    DOOR_OPEN: ['Cửa đang mở', 'Cảm biến báo cửa đang mở.'],
    WATER_LEAK: ['Phát hiện rò rỉ nước', 'Cảm biến phát hiện nước tại khu vực này.'],
};

function localizeAlert({ type, message, roomCode, roomName }) {
    const label = Object.hasOwn(roomNames, roomCode) ? roomNames[roomCode] : roomName ?? 'Smart Home';
    const text = typeof message === 'string' ? message.trim() : '';
    const code = String(type ?? '').trim().toUpperCase().replace(/[ -]+/g, '_');
    const originalVietnamese = /[đĐăĂâÂêÊôÔơƠưƯÀ-ỹ]/u.test(text.normalize('NFC'));
    const [title, fallback] = Object.hasOwn(alertContent, code)
        ? alertContent[code]
        : ['Cảnh báo thiết bị', 'Thiết bị phát hiện bất thường. Hãy mở ứng dụng để kiểm tra.'];

    // Keep measured values carried by English temperature and humidity messages.
    const [measurement] = ['HIGH_TEMPERATURE', 'LOW_TEMPERATURE'].includes(code)
        ? text.match(/-?\d+(?:[.,]\d+)?\s*°?\s*C\b/i) ?? []
        : ['HIGH_HUMIDITY', 'LOW_HUMIDITY', 'DRY_SOIL', 'SOIL_DRY'].includes(code)
            ? text.match(/\b\d+(?:[.,]\d+)?\s*%/) ?? []
            : [];

    const displayMeasurement = measurement?.replace(/\s*°?\s*C$/i, ' °C');

    return {
        title,
        roomName: label,
        message: originalVietnamese ? text : displayMeasurement ? `${fallback} Giá trị ghi nhận: ${displayMeasurement}.` : fallback,
    };
}

module.exports = { localizeAlert };
