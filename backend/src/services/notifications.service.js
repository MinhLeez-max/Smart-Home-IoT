const { getPool } = require('../config/database');
const { localizeAlert } = require('../utils/alert-content');

const sensorCodesByAlert = new Map([
    ['GAS_LEAK', 'gasDetected'],
    ['HIGH_TEMPERATURE', 'temperature'],
    ['INTRUSION', 'motion'],
    ['DRY_SOIL', 'soilMoisture'],
    ['SOIL_DRY', 'soilMoisture'],
]);

function getAlertSensorCode(alert) {
    return typeof alert.sensorCode === 'string'
        ? alert.sensorCode
        : sensorCodesByAlert.get(alert.type);
}

async function sendSensorAlert(controllerId, room, alert) {
    const sensorCode = getAlertSensorCode(alert);

    if (!sensorCode || sensorCode.length > 50) return;

    const pool = await getPool();
    const { rows } = await pool.query(`
        SELECT d.Token AS token, d.UserId AS "userId", d.UpdatedAt::text AS "registeredAt",
               s.SensorId AS "sensorId", r.RoomName AS "roomName"
        FROM Sensors s
        JOIN Controllers c ON c.ControllerId = s.ControllerId
        JOIN Rooms r ON r.RoomId = c.RoomId
        JOIN SensorNotificationPreferences p ON p.SensorId = s.SensorId
        JOIN Users u ON u.UserId = p.UserId AND u.IsActive
        JOIN PushDevices d ON d.UserId = p.UserId
        WHERE s.ControllerId = $1 AND s.SensorCode = $2
        ORDER BY d.Token
    `, [controllerId, sensorCode]);

    await deliverPush(pool, rows, device => {
        const content = localizeAlert({
            type: alert.type, message: alert.message, roomCode: room, roomName: device.roomName
        });
        return {
            title: content.title + ' · ' + content.roomName,
            body: content.message,
            data: { room, sensorId: device.sensorId, alertType: alert.type },
        };
    });
}

async function sendDeviceState(deviceId, room, state) {
    const pool = await getPool();
    const { rows } = await pool.query(`
        SELECT d.Token AS token, d.UserId AS "userId", d.UpdatedAt::text AS "registeredAt",
               device.DeviceName AS "deviceName", device.DeviceCode AS "deviceCode",
               r.RoomName AS "roomName"
        FROM Devices device
        JOIN Controllers c ON c.ControllerId = device.ControllerId
        JOIN Rooms r ON r.RoomId = c.RoomId
        JOIN DeviceNotificationPreferences p ON p.DeviceId = device.DeviceId
        JOIN Users u ON u.UserId = p.UserId AND u.IsActive
        JOIN PushDevices d ON d.UserId = p.UserId
        WHERE device.DeviceId = $1
        ORDER BY d.Token
    `, [deviceId]);

    await deliverPush(pool, rows, device => ({
        title: device.deviceName,
        body: deviceStateMessage(device.roomName, device.deviceCode, state),
        data: { room, deviceId, state, eventType: 'DEVICE_STATE_CHANGED' },
    }));
}

function deviceStateMessage(roomName, deviceCode, state) {
    const labels = {
        lock: ['Đã mở khóa', 'Đã khóa'],
        curtain: ['Đã đóng', 'Đã mở'],
        armed: ['Đã tắt chế độ bảo vệ', 'Đã bật chế độ bảo vệ'],
    };
    const [off, on] = labels[deviceCode] ?? ['Đã tắt', 'Đã bật'];
    return roomName + ' · ' + (state ? on : off);
}

async function deliverPush(pool, rows, message) {
    const accessToken = process.env.EXPO_ACCESS_TOKEN;
    for (let offset = 0; offset < rows.length; offset += 100) {
        const batch = rows.slice(offset, offset + 100);
        const response = await fetch('https://exp.host/--/api/v2/push/send', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
            },
            signal: AbortSignal.timeout(10000),
            body: JSON.stringify(batch.map(device => ({
                to: device.token,
                ...message(device),
                sound: 'default',
                channelId: 'sensor-alerts',
                priority: 'high',
                ttl: 900,
            }))),
        });

        if (!response.ok) throw new Error(`Expo Push Service HTTP ${response.status}`);

        const { data: tickets } = await response.json();
        if (!Array.isArray(tickets) || tickets.length !== batch.length) {
            throw new Error('Unexpected response from Expo Push Service');
        }

        for (const [index, ticket] of tickets.entries()) {
            if (ticket.status !== 'error') continue;
            if (ticket.details?.error === 'DeviceNotRegistered') {
                const device = batch[index];
                await pool.query(
                    'DELETE FROM PushDevices WHERE Token = $1 AND UserId = $2 AND UpdatedAt = $3::timestamptz',
                    [device.token, device.userId, device.registeredAt]
                );
            } else {
                console.warn('[PUSH] Expo rejected a notification:', ticket.details?.error ?? 'Unknown error');
            }
        }
    }
}

module.exports = { getAlertSensorCode, sendSensorAlert, sendDeviceState };
