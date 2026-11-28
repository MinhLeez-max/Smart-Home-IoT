
const {
    sql,
    getPool
} = require('../config/database');

// ================= ROOMS =================

async function getRooms() {

    const pool = await getPool();

    const result = await pool.request().query(`
        SELECT
            r.RoomId,
            r.RoomName,
            r.RoomCode,
            r.Icon,
            r.Description,

            (
                SELECT COUNT(*)
                FROM Controllers c
                WHERE c.RoomId = r.RoomId
            ) AS TotalControllers,

            (
                SELECT COUNT(*)
                FROM Controllers c
                WHERE c.RoomId = r.RoomId
                  AND c.IsOnline = 1
            ) AS OnlineControllers,

            (
                SELECT COUNT(*)
                FROM Devices d
                JOIN Controllers c
                    ON d.ControllerId = c.ControllerId
                WHERE c.RoomId = r.RoomId
            ) AS TotalDevices,

            (
                SELECT COUNT(*)
                FROM Sensors s
                JOIN Controllers c
                    ON s.ControllerId = c.ControllerId
                WHERE c.RoomId = r.RoomId
            ) AS TotalSensors

        FROM Rooms r
        ORDER BY r.RoomId
    `);

    return result.recordset;
}

async function getRoomById(roomId) {

    const pool = await getPool();

    const result = await pool.request()
        .input('roomId', sql.Int, roomId)
        .query(`
            SELECT *
            FROM Rooms
            WHERE RoomId = @roomId
        `);

    return result.recordset[0] || null;
}

// ================= CONTROLLERS =================

async function getControllers(roomId = null) {

    const pool = await getPool();

    const result = await pool.request()
        .input('roomId', sql.Int, roomId)
        .query(`
            SELECT
                c.ControllerId,
                c.ControllerCode,
                c.ControllerName,
                c.RoomId,
                r.RoomName,
                r.RoomCode,
                c.IsOnline,
                c.Mode,
                c.LastSeen
            FROM Controllers c
            JOIN Rooms r
                ON c.RoomId = r.RoomId
            WHERE @roomId IS NULL
               OR c.RoomId = @roomId
            ORDER BY c.ControllerId
        `);

    return result.recordset;
}

// ================= DEVICES =================

async function getDevices(roomId = null) {

    const pool = await getPool();

    const result = await pool.request()
        .input('roomId', sql.Int, roomId)
        .query(`
            SELECT
                d.DeviceId,
                d.DeviceName,
                d.DeviceCode,
                d.DeviceType,
                d.Icon,
                d.IsControllable,

                c.ControllerId,
                c.ControllerCode,
                c.IsOnline,
                c.Mode,

                r.RoomId,
                r.RoomName,
                r.RoomCode,

                ds.StateValue,
                ds.UpdatedAt

            FROM Devices d

            JOIN Controllers c
                ON d.ControllerId = c.ControllerId

            JOIN Rooms r
                ON c.RoomId = r.RoomId

            LEFT JOIN DeviceStates ds
                ON d.DeviceId = ds.DeviceId

            WHERE @roomId IS NULL
               OR r.RoomId = @roomId

            ORDER BY r.RoomId, d.DeviceId
        `);

    return result.recordset;
}

async function getDeviceById(deviceId) {

    const pool = await getPool();

    const result = await pool.request()
        .input('deviceId', sql.Int, deviceId)
        .query(`
            SELECT
                d.DeviceId,
                d.DeviceName,
                d.DeviceCode,
                d.DeviceType,
                d.Icon,
                d.IsControllable,

                c.ControllerId,
                c.ControllerCode,
                c.IsOnline,
                c.Mode,

                r.RoomId,
                r.RoomName,
                r.RoomCode,

                ds.StateValue,
                ds.UpdatedAt

            FROM Devices d

            JOIN Controllers c
                ON d.ControllerId = c.ControllerId

            JOIN Rooms r
                ON c.RoomId = r.RoomId

            LEFT JOIN DeviceStates ds
                ON d.DeviceId = ds.DeviceId

            WHERE d.DeviceId = @deviceId
        `);

    return result.recordset[0] || null;
}

// ================= SENSORS =================

async function getSensors(roomId) {

    const pool = await getPool();

    const result = await pool.request()
        .input('roomId', sql.Int, roomId)
        .query(`
            SELECT
                s.SensorId,
                s.SensorName,
                s.SensorCode,
                s.SensorType,
                s.Unit,

                c.ControllerId,
                c.ControllerCode,
                c.IsOnline,

                r.RoomId,
                r.RoomName,
                r.RoomCode,

                latest.SensorValue,
                latest.RecordedAt

            FROM Sensors s

            JOIN Controllers c
                ON s.ControllerId = c.ControllerId

            JOIN Rooms r
                ON c.RoomId = r.RoomId

            OUTER APPLY (
                SELECT TOP 1
                    sr.SensorValue,
                    sr.RecordedAt
                FROM SensorReadings sr
                WHERE sr.SensorId = s.SensorId
                ORDER BY
                    sr.RecordedAt DESC,
                    sr.ReadingId DESC
            ) latest

            WHERE r.RoomId = @roomId

            ORDER BY s.SensorId
        `);

    return result.recordset;
}

async function getLatestSensor(sensorId) {

    const pool = await getPool();

    const result = await pool.request()
        .input('sensorId', sql.Int, sensorId)
        .query(`
            SELECT
                s.SensorId,
                s.SensorName,
                s.SensorCode,
                s.SensorType,
                s.Unit,

                r.RoomId,
                r.RoomName,

                c.IsOnline,

                latest.SensorValue,
                latest.RecordedAt

            FROM Sensors s

            JOIN Controllers c
                ON s.ControllerId = c.ControllerId

            JOIN Rooms r
                ON c.RoomId = r.RoomId

            OUTER APPLY (
                SELECT TOP 1
                    sr.SensorValue,
                    sr.RecordedAt
                FROM SensorReadings sr
                WHERE sr.SensorId = s.SensorId
                ORDER BY
                    sr.RecordedAt DESC,
                    sr.ReadingId DESC
            ) latest

            WHERE s.SensorId = @sensorId
        `);

    return result.recordset[0] || null;
}

// ================= DASHBOARD =================

async function getDashboard() {

    const pool = await getPool();

    const result = await pool.request().query(`
        SELECT

            (SELECT COUNT(*) FROM Rooms)
                AS TotalRooms,

            (SELECT COUNT(*) FROM Controllers)
                AS TotalControllers,

            (SELECT COUNT(*) FROM Controllers
             WHERE IsOnline = 1)
                AS OnlineControllers,

            (SELECT COUNT(*) FROM Controllers
             WHERE IsOnline = 0)
                AS OfflineControllers,

            (SELECT COUNT(*) FROM Devices)
                AS TotalDevices,

            (SELECT COUNT(*)
             FROM Devices d
             JOIN DeviceStates ds
                 ON d.DeviceId = ds.DeviceId
             JOIN Controllers c
                 ON d.ControllerId = c.ControllerId
             WHERE ds.StateValue = 1
               AND c.IsOnline = 1
               AND d.DeviceType IN
                   ('LIGHT', 'FAN', 'PUMP'))
                AS ActiveDevices,

            (SELECT COUNT(*) FROM Sensors)
                AS TotalSensors,

            (SELECT COUNT(*) FROM Alerts
             WHERE IsActive = 1)
                AS ActiveAlerts,

            (SELECT COUNT(*) FROM Alerts
             WHERE IsRead = 0)
                AS UnreadAlerts
    `);

    return result.recordset[0];
}

module.exports = {
    getRooms,
    getRoomById,
    getControllers,
    getDevices,
    getDeviceById,
    getSensors,
    getLatestSensor,
    getDashboard
};
