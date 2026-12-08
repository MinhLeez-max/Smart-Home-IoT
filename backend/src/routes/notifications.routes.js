const express = require('express');
const { getPool } = require('../config/database');

const router = express.Router();
const pushTokenPattern = /^(Expo|Exponent)PushToken\[[A-Za-z0-9_-]{1,128}\]$/;

router.get('/sensors', async (req, res) => {
    const pool = await getPool();
    const { rows } = await pool.query(`
        SELECT s.SensorId AS "SensorId", s.SensorName AS "SensorName",
               s.SensorCode AS "SensorCode", r.RoomId AS "RoomId",
               r.RoomCode AS "RoomCode", r.RoomName AS "RoomName",
               (p.SensorId IS NOT NULL) AS "Enabled"
        FROM Sensors s
        JOIN Controllers c ON c.ControllerId = s.ControllerId
        JOIN Rooms r ON r.RoomId = c.RoomId
        LEFT JOIN SensorNotificationPreferences p
            ON p.SensorId = s.SensorId AND p.UserId = $1
        ORDER BY r.RoomId, s.SensorId
    `, [req.user.UserId]);

    res.json({ success: true, data: rows });
});

router.put('/sensors/:id', async (req, res) => {
    const sensorId = Number(req.params.id);
    const { enabled } = req.body ?? {};
    if (!/^\d+$/.test(req.params.id) || !Number.isInteger(sensorId) ||
        sensorId < 1 || sensorId > 2147483647 || typeof enabled !== 'boolean') {
        return res.status(400).json({ success: false, message: 'Invalid sensor or enabled value' });
    }

    const userId = req.user.UserId;
    const pool = await getPool();
    const { rowCount } = await pool.query('SELECT 1 FROM Sensors WHERE SensorId = $1', [sensorId]);
    if (rowCount === 0) return res.status(404).json({ success: false, message: 'Sensor not found' });

    if (enabled) {
        await pool.query(`
            INSERT INTO SensorNotificationPreferences (UserId, SensorId)
            VALUES ($1, $2) ON CONFLICT DO NOTHING
        `, [userId, sensorId]);
    } else {
        await pool.query(
            'DELETE FROM SensorNotificationPreferences WHERE UserId = $1 AND SensorId = $2',
            [userId, sensorId]
        );
    }
    res.json({ success: true, data: { SensorId: sensorId, Enabled: enabled } });
});

router.get('/devices', async (req, res) => {
    const pool = await getPool();
    const { rows } = await pool.query(`
        SELECT d.DeviceId AS "DeviceId", d.DeviceName AS "DeviceName",
               r.RoomId AS "RoomId", r.RoomName AS "RoomName",
               (p.DeviceId IS NOT NULL) AS "Enabled"
        FROM Devices d
        JOIN Controllers c ON c.ControllerId = d.ControllerId
        JOIN Rooms r ON r.RoomId = c.RoomId
        LEFT JOIN DeviceNotificationPreferences p
            ON p.DeviceId = d.DeviceId AND p.UserId = $1
        ORDER BY r.RoomId, d.DeviceId
    `, [req.user.UserId]);

    res.json({ success: true, data: rows });
});

router.put('/devices/:id', async (req, res) => {
    const deviceId = Number(req.params.id);
    const { enabled } = req.body ?? {};
    if (!/^\d+$/.test(req.params.id) || !Number.isInteger(deviceId) ||
        deviceId < 1 || deviceId > 2147483647 || typeof enabled !== 'boolean') {
        return res.status(400).json({ success: false, message: 'Invalid device or enabled value' });
    }

    const userId = req.user.UserId;
    const pool = await getPool();
    const { rowCount } = await pool.query('SELECT 1 FROM Devices WHERE DeviceId = $1', [deviceId]);
    if (rowCount === 0) return res.status(404).json({ success: false, message: 'Device not found' });

    if (enabled) {
        await pool.query(`
            INSERT INTO DeviceNotificationPreferences (UserId, DeviceId)
            VALUES ($1, $2) ON CONFLICT DO NOTHING
        `, [userId, deviceId]);
    } else {
        await pool.query(
            'DELETE FROM DeviceNotificationPreferences WHERE UserId = $1 AND DeviceId = $2',
            [userId, deviceId]
        );
    }
    res.json({ success: true, data: { DeviceId: deviceId, Enabled: enabled } });
});

router.put('/device', async (req, res) => {
    const { token } = req.body ?? {};
    if (typeof token !== 'string' || !pushTokenPattern.test(token)) {
        return res.status(400).json({ success: false, message: 'Invalid Expo push token' });
    }

    const pool = await getPool();
    await pool.query(`
        INSERT INTO PushDevices (Token, UserId) VALUES ($1, $2)
        ON CONFLICT (Token) DO UPDATE SET UserId = EXCLUDED.UserId, UpdatedAt = now()
    `, [token, req.user.UserId]);
    res.json({ success: true });
});

router.delete('/device', async (req, res) => {
    const { token } = req.body ?? {};
    if (typeof token !== 'string' || !pushTokenPattern.test(token)) {
        return res.status(400).json({ success: false, message: 'Invalid Expo push token' });
    }

    const pool = await getPool();
    await pool.query('DELETE FROM PushDevices WHERE Token = $1 AND UserId = $2', [token, req.user.UserId]);
    res.json({ success: true });
});

module.exports = router;
