
USE SmartHomeDB;
GO

SET XACT_ABORT ON;
BEGIN TRANSACTION;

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
    (N'Phòng khách', 'livingroom', 'sofa',
     N'Giám sát nhiệt độ, độ ẩm, đèn và quạt'),

    (N'Phòng ngủ', 'bedroom', 'bed-double',
     N'Điều khiển đèn ngủ và rèm cửa'),

    (N'Nhà bếp', 'kitchen', 'cooking-pot',
     N'Giám sát khí gas và nhiệt độ'),

    (N'Cửa và an ninh', 'security', 'shield-check',
     N'Kiểm soát ra vào và cảnh báo an ninh'),

    (N'Sân vườn', 'garden', 'sprout',
     N'Tưới cây và chiếu sáng tự động');

-- =============================================
-- 3. THEM 5 ESP32
-- =============================================

DECLARE @Prefix VARCHAR(100) =
    'smarthome-student-261126';

INSERT INTO Controllers
    (RoomId, ControllerCode, ControllerName, MqttTopic)
SELECT
    r.RoomId,
    v.ControllerCode,
    v.ControllerName,
    CONCAT(@Prefix, '/', r.RoomCode)
FROM Rooms r
JOIN (VALUES
    ('livingroom', 'esp32-01', N'ESP32 Phòng khách'),
    ('bedroom', 'esp32-02', N'ESP32 Phòng ngủ'),
    ('kitchen', 'esp32-03', N'ESP32 Nhà bếp'),
    ('security', 'esp32-04', N'ESP32 An ninh'),
    ('garden', 'esp32-05', N'ESP32 Sân vườn')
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
    ('esp32-01', N'Đèn phòng khách',
     'light', 'LIGHT', 1, 'lightbulb'),

    ('esp32-01', N'Quạt phòng khách',
     'fan', 'FAN', 1, 'fan'),

    -- Phong ngu
    ('esp32-02', N'Đèn phòng ngủ',
     'light', 'LIGHT', 1, 'lightbulb'),

    ('esp32-02', N'Rèm cửa',
     'curtain', 'CURTAIN', 1, 'blinds'),

    -- Nha bep
    ('esp32-03', N'Đèn nhà bếp',
     'light', 'LIGHT', 1, 'lightbulb'),

    ('esp32-03', N'Quạt thông gió',
     'fan', 'FAN', 1, 'fan'),

    ('esp32-03', N'Còi và đèn cảnh báo',
     'alarm', 'ALARM', 0, 'siren'),

    -- An ninh
    ('esp32-04', N'Khóa cửa',
     'lock', 'LOCK', 1, 'lock'),

    ('esp32-04', N'Chế độ bảo vệ',
     'armed', 'SECURITY', 1, 'shield-check'),

    ('esp32-04', N'Còi an ninh',
     'alarm', 'ALARM', 0, 'siren'),

    -- San vuon
    ('esp32-05', N'Máy bơm nước',
     'pump', 'PUMP', 1, 'droplets'),

    ('esp32-05', N'Đèn sân vườn',
     'light', 'LIGHT', 1, 'lightbulb')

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
    ('esp32-01', N'Nhiệt độ',
     'temperature', 'TEMPERATURE', N'°C'),

    ('esp32-01', N'Độ ẩm không khí',
     'humidity', 'HUMIDITY', N'%'),

    ('esp32-01', N'Chuyển động',
     'motion', 'MOTION', N'Boolean'),

    -- Phong ngu
    ('esp32-02', N'Nhiệt độ',
     'temperature', 'TEMPERATURE', N'°C'),

    ('esp32-02', N'Độ ẩm không khí',
     'humidity', 'HUMIDITY', N'%'),

    ('esp32-02', N'Ánh sáng',
     'lux', 'LIGHT_LEVEL', N'lux'),

    -- Nha bep
    ('esp32-03', N'Nhiệt độ',
     'temperature', 'TEMPERATURE', N'°C'),

    ('esp32-03', N'Độ ẩm không khí',
     'humidity', 'HUMIDITY', N'%'),

    ('esp32-03', N'Phát hiện khí gas',
     'gasDetected', 'GAS', N'Boolean'),

    -- An ninh
    ('esp32-04', N'Chuyển động',
     'motion', 'MOTION', N'Boolean'),

    -- San vuon
    ('esp32-05', N'Độ ẩm đất',
     'soilMoisture', 'SOIL_MOISTURE', N'%'),

    ('esp32-05', N'Ánh sáng',
     'lux', 'LIGHT_LEVEL', N'lux')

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

    ('esp32-01', N'Bật đèn khi có người',
     'motion', '=', 1, 'light', 1),

    ('esp32-01', N'Tắt đèn khi không có người',
     'motion', '=', 0, 'light', 0),

    ('esp32-01', N'Bật quạt khi nóng',
     'temperature', '>=', 30, 'fan', 1),

    ('esp32-01', N'Tắt quạt khi mát',
     'temperature', '<', 30, 'fan', 0),

    ('esp32-02', N'Bật đèn khi trời tối',
     'lux', '<', 100, 'light', 1),

    ('esp32-02', N'Tắt đèn khi trời sáng',
     'lux', '>=', 100, 'light', 0),

    ('esp32-02', N'Mở rèm khi trời sáng',
     'lux', '>=', 100, 'curtain', 1),

    ('esp32-02', N'Đóng rèm khi trời tối',
     'lux', '<', 100, 'curtain', 0),

    ('esp32-05', N'Bật bơm khi đất khô',
     'soilMoisture', '<', 30, 'pump', 1),

    ('esp32-05', N'Tắt bơm khi đất đủ ẩm',
     'soilMoisture', '>=', 60, 'pump', 0),

    ('esp32-05', N'Bật đèn sân vườn',
     'lux', '<', 100, 'light', 1),

    ('esp32-05', N'Tắt đèn sân vườn',
     'lux', '>=', 100, 'light', 0)

) v(ControllerCode, RuleName, SensorCode,
    Operator, Threshold, DeviceCode, ActionValue)
ON c.ControllerCode = v.ControllerCode

JOIN Sensors s
ON s.ControllerId = c.ControllerId
AND s.SensorCode = v.SensorCode

JOIN Devices d
ON d.ControllerId = c.ControllerId
AND d.DeviceCode = v.DeviceCode;

COMMIT TRANSACTION;

PRINT N'Them du lieu khoi tao thanh cong!';
GO
