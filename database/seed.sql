BEGIN;

SET LOCAL search_path TO public;

-- =============================================
-- 1. THEM PHAN QUYEN
-- =============================================

INSERT INTO Roles (RoleName)
VALUES ('ADMIN'), ('USER');

-- =============================================
-- 2. THEM 5 PHONG
-- =============================================

INSERT INTO Rooms
    (RoomName, RoomCode, Icon, Description)
VALUES
    ('Phòng khách', 'livingroom', 'sofa',
     'Giám sát nhiệt độ, độ ẩm, đèn và quạt'),

    ('Phòng ngủ', 'bedroom', 'bed-double',
     'Điều khiển đèn ngủ và rèm cửa'),

    ('Nhà bếp', 'kitchen', 'cooking-pot',
     'Giám sát khí gas và nhiệt độ'),

    ('Cửa và an ninh', 'security', 'shield-check',
     'Kiểm soát ra vào và cảnh báo an ninh'),

    ('Sân vườn', 'garden', 'sprout',
     'Tưới cây và chiếu sáng tự động');

-- =============================================
-- 3. THEM 5 ESP32
-- =============================================

INSERT INTO Controllers
    (RoomId, ControllerCode, ControllerName, MqttTopic)
SELECT
    r.RoomId,
    v.ControllerCode,
    v.ControllerName,
    'smarthome-student-261126/' || r.RoomCode
FROM Rooms r
JOIN (VALUES
    ('livingroom', 'esp32-01', 'ESP32 Phòng khách'),
    ('bedroom', 'esp32-02', 'ESP32 Phòng ngủ'),
    ('kitchen', 'esp32-03', 'ESP32 Nhà bếp'),
    ('security', 'esp32-04', 'ESP32 An ninh'),
    ('garden', 'esp32-05', 'ESP32 Sân vườn')
) v(RoomCode, ControllerCode, ControllerName)
ON r.RoomCode = v.RoomCode;

-- =============================================
-- 4. THEM THIET BI
-- =============================================

INSERT INTO Devices
    (ControllerId, DeviceName, DeviceCode,
     DeviceType, IsControllable, Icon)
SELECT
    c.ControllerId,
    v.DeviceName,
    v.DeviceCode,
    v.DeviceType,
    v.IsControllable,
    v.Icon
FROM Controllers c
JOIN (VALUES

    -- Phong khach
    ('esp32-01', 'Đèn phòng khách',
     'light', 'LIGHT', true, 'lightbulb'),

    ('esp32-01', 'Quạt phòng khách',
     'fan', 'FAN', true, 'fan'),

    -- Phong ngu
    ('esp32-02', 'Đèn phòng ngủ',
     'light', 'LIGHT', true, 'lightbulb'),

    ('esp32-02', 'Rèm cửa',
     'curtain', 'CURTAIN', true, 'blinds'),

    -- Nha bep
    ('esp32-03', 'Đèn nhà bếp',
     'light', 'LIGHT', true, 'lightbulb'),

    ('esp32-03', 'Quạt thông gió',
     'fan', 'FAN', true, 'fan'),

    ('esp32-03', 'Còi và đèn cảnh báo',
     'alarm', 'ALARM', false, 'siren'),

    -- An ninh
    ('esp32-04', 'Khóa cửa',
     'lock', 'LOCK', true, 'lock'),

    ('esp32-04', 'Chế độ bảo vệ',
     'armed', 'SECURITY', true, 'shield-check'),

    ('esp32-04', 'Còi an ninh',
     'alarm', 'ALARM', false, 'siren'),

    -- San vuon
    ('esp32-05', 'Máy bơm nước',
     'pump', 'PUMP', true, 'droplets'),

    ('esp32-05', 'Đèn sân vườn',
     'light', 'LIGHT', true, 'lightbulb')

) v(ControllerCode, DeviceName, DeviceCode,
    DeviceType, IsControllable, Icon)
ON c.ControllerCode = v.ControllerCode;

-- =============================================
-- 5. THEM CAM BIEN
-- =============================================

INSERT INTO Sensors
    (ControllerId, SensorName, SensorCode,
     SensorType, Unit)
SELECT
    c.ControllerId,
    v.SensorName,
    v.SensorCode,
    v.SensorType,
    v.Unit
FROM Controllers c
JOIN (VALUES

    -- Phong khach
    ('esp32-01', 'Nhiệt độ',
     'temperature', 'TEMPERATURE', '°C'),

    ('esp32-01', 'Độ ẩm không khí',
     'humidity', 'HUMIDITY', '%'),

    ('esp32-01', 'Chuyển động',
     'motion', 'MOTION', 'Boolean'),

    -- Phong ngu
    ('esp32-02', 'Nhiệt độ',
     'temperature', 'TEMPERATURE', '°C'),

    ('esp32-02', 'Độ ẩm không khí',
     'humidity', 'HUMIDITY', '%'),

    ('esp32-02', 'Ánh sáng',
     'lux', 'LIGHT_LEVEL', 'lux'),

    -- Nha bep
    ('esp32-03', 'Nhiệt độ',
     'temperature', 'TEMPERATURE', '°C'),

    ('esp32-03', 'Độ ẩm không khí',
     'humidity', 'HUMIDITY', '%'),

    ('esp32-03', 'Phát hiện khí gas',
     'gasDetected', 'GAS', 'Boolean'),

    -- An ninh
    ('esp32-04', 'Chuyển động',
     'motion', 'MOTION', 'Boolean'),

    -- San vuon
    ('esp32-05', 'Độ ẩm đất',
     'soilMoisture', 'SOIL_MOISTURE', '%'),

    ('esp32-05', 'Ánh sáng',
     'lux', 'LIGHT_LEVEL', 'lux')

) v(ControllerCode, SensorName, SensorCode,
    SensorType, Unit)
ON c.ControllerCode = v.ControllerCode;

-- =============================================
-- 6. KHOI TAO TRANG THAI THIET BI
-- NULL = CHUA NHAN DU LIEU TU ESP32
-- =============================================

INSERT INTO DeviceStates (DeviceId, StateValue)
SELECT DeviceId, NULL
FROM Devices;

-- =============================================
-- 7. THEM QUY TAC TU DONG HOA
-- =============================================

INSERT INTO AutomationRules
    (RoomId, RuleName, SensorId, Operator,
     Threshold, TargetDeviceId, ActionValue)
SELECT
    c.RoomId,
    v.RuleName,
    s.SensorId,
    v.Operator,
    v.Threshold,
    d.DeviceId,
    v.ActionValue
FROM Controllers c
JOIN (VALUES

    ('esp32-01', 'Bật đèn khi có người',
     'motion', '=', 1, 'light', true),

    ('esp32-01', 'Tắt đèn khi không có người',
     'motion', '=', 0, 'light', false),

    ('esp32-01', 'Bật quạt khi nóng',
     'temperature', '>=', 30, 'fan', true),

    ('esp32-01', 'Tắt quạt khi mát',
     'temperature', '<', 30, 'fan', false),

    ('esp32-02', 'Bật đèn khi trời tối',
     'lux', '<', 100, 'light', true),

    ('esp32-02', 'Tắt đèn khi trời sáng',
     'lux', '>=', 100, 'light', false),

    ('esp32-02', 'Mở rèm khi trời sáng',
     'lux', '>=', 100, 'curtain', true),

    ('esp32-02', 'Đóng rèm khi trời tối',
     'lux', '<', 100, 'curtain', false),

    ('esp32-05', 'Bật bơm khi đất khô',
     'soilMoisture', '<', 30, 'pump', true),

    ('esp32-05', 'Tắt bơm khi đất đủ ẩm',
     'soilMoisture', '>=', 60, 'pump', false),

    ('esp32-05', 'Bật đèn sân vườn',
     'lux', '<', 100, 'light', true),

    ('esp32-05', 'Tắt đèn sân vườn',
     'lux', '>=', 100, 'light', false)

) v(ControllerCode, RuleName, SensorCode,
    Operator, Threshold, DeviceCode, ActionValue)
ON c.ControllerCode = v.ControllerCode

JOIN Sensors s
ON s.ControllerId = c.ControllerId
AND s.SensorCode = v.SensorCode

JOIN Devices d
ON d.ControllerId = c.ControllerId
AND d.DeviceCode = v.DeviceCode;

COMMIT;
