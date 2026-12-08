
const { getPool } = require('../config/database');

// ================= ROOMS =================

async function getRooms() {

    const pool = await getPool();

    const result = await pool.query(`
        SELECT
            r.RoomId AS "RoomId",
            r.RoomName AS "RoomName",
            r.RoomCode AS "RoomCode",
            r.Icon AS "Icon",
            r.Description AS "Description",

            (
                SELECT COUNT(*)::double precision
                FROM Controllers c
                WHERE c.RoomId = r.RoomId
            ) AS "TotalControllers",

            (
                SELECT COUNT(*)::double precision
                FROM Controllers c
                WHERE c.RoomId = r.RoomId
                  AND c.IsOnline = true
            ) AS "OnlineControllers",

            (
                SELECT COUNT(*)::double precision
                FROM Devices d
                JOIN Controllers c
                    ON d.ControllerId = c.ControllerId
                WHERE c.RoomId = r.RoomId
            ) AS "TotalDevices",

            (
                SELECT COUNT(*)::double precision
                FROM Sensors s
                JOIN Controllers c
                    ON s.ControllerId = c.ControllerId
                WHERE c.RoomId = r.RoomId
            ) AS "TotalSensors"

        FROM Rooms r
        ORDER BY r.RoomId
    `);

    return result.rows;
}

async function getRoomById(roomId) {

    const pool = await getPool();

    const result = await pool.query(`
            SELECT RoomId AS "RoomId", RoomName AS "RoomName", RoomCode AS "RoomCode", Icon AS "Icon", Description AS "Description"
            FROM Rooms
            WHERE RoomId = $1
    `, [roomId]);

    return result.rows[0] || null;
}

// ================= CONTROLLERS =================

async function getControllers(roomId = null) {

    const pool = await getPool();

    const result = await pool.query(`
            SELECT
                c.ControllerId AS "ControllerId",
                c.ControllerCode AS "ControllerCode",
                c.ControllerName AS "ControllerName",
                c.RoomId AS "RoomId",
                r.RoomName AS "RoomName",
                r.RoomCode AS "RoomCode",
                c.IsOnline AS "IsOnline",
                c.Mode AS "Mode",
                c.LastSeen AS "LastSeen"
            FROM Controllers c
            JOIN Rooms r
                ON c.RoomId = r.RoomId
            WHERE $1::integer IS NULL
               OR c.RoomId = $1::integer
            ORDER BY c.ControllerId
    `, [roomId]);

    return result.rows;
}

// ================= DEVICES =================

async function getDevices(roomId = null) {

    const pool = await getPool();

    const result = await pool.query(`
            SELECT
                d.DeviceId AS "DeviceId",
                d.DeviceName AS "DeviceName",
                d.DeviceCode AS "DeviceCode",
                d.DeviceType AS "DeviceType",
                d.Icon AS "Icon",
                d.IsControllable AS "IsControllable",

                c.ControllerId AS "ControllerId",
                c.ControllerCode AS "ControllerCode",
                c.IsOnline AS "IsOnline",
                c.Mode AS "Mode",

                r.RoomId AS "RoomId",
                r.RoomName AS "RoomName",
                r.RoomCode AS "RoomCode",

                ds.StateValue AS "StateValue",
                ds.UpdatedAt AS "UpdatedAt"

            FROM Devices d

            JOIN Controllers c
                ON d.ControllerId = c.ControllerId

            JOIN Rooms r
                ON c.RoomId = r.RoomId

            LEFT JOIN DeviceStates ds
                ON d.DeviceId = ds.DeviceId

            WHERE $1::integer IS NULL
               OR r.RoomId = $1::integer

            ORDER BY r.RoomId, d.DeviceId
    `, [roomId]);

    return result.rows;
}

async function getDeviceById(deviceId) {

    const pool = await getPool();

    const result = await pool.query(`
            SELECT
                d.DeviceId AS "DeviceId",
                d.DeviceName AS "DeviceName",
                d.DeviceCode AS "DeviceCode",
                d.DeviceType AS "DeviceType",
                d.Icon AS "Icon",
                d.IsControllable AS "IsControllable",

                c.ControllerId AS "ControllerId",
                c.ControllerCode AS "ControllerCode",
                c.IsOnline AS "IsOnline",
                c.Mode AS "Mode",

                r.RoomId AS "RoomId",
                r.RoomName AS "RoomName",
                r.RoomCode AS "RoomCode",

                ds.StateValue AS "StateValue",
                ds.UpdatedAt AS "UpdatedAt"

            FROM Devices d

            JOIN Controllers c
                ON d.ControllerId = c.ControllerId

            JOIN Rooms r
                ON c.RoomId = r.RoomId

            LEFT JOIN DeviceStates ds
                ON d.DeviceId = ds.DeviceId

            WHERE d.DeviceId = $1
    `, [deviceId]);

    return result.rows[0] || null;
}

// ================= SENSORS =================

async function getSensors(roomId) {

    const pool = await getPool();

    const result = await pool.query(`
            SELECT
                s.SensorId AS "SensorId",
                s.SensorName AS "SensorName",
                s.SensorCode AS "SensorCode",
                s.SensorType AS "SensorType",
                s.Unit AS "Unit",

                c.ControllerId AS "ControllerId",
                c.ControllerCode AS "ControllerCode",
                c.IsOnline AS "IsOnline",

                r.RoomId AS "RoomId",
                r.RoomName AS "RoomName",
                r.RoomCode AS "RoomCode",

                latest.SensorValue AS "SensorValue",
                latest.RecordedAt AS "RecordedAt"

            FROM Sensors s

            JOIN Controllers c
                ON s.ControllerId = c.ControllerId

            JOIN Rooms r
                ON c.RoomId = r.RoomId

            LEFT JOIN LATERAL (
                SELECT
                    sr.SensorValue,
                    sr.RecordedAt
                FROM SensorReadings sr
                WHERE sr.SensorId = s.SensorId
                ORDER BY
                    sr.RecordedAt DESC,
                    sr.ReadingId DESC
                LIMIT 1
            ) latest ON true

            WHERE r.RoomId = $1

            ORDER BY s.SensorId
    `, [roomId]);

    return result.rows;
}

async function getLatestSensor(sensorId) {

    const pool = await getPool();

    const result = await pool.query(`
            SELECT
                s.SensorId AS "SensorId",
                s.SensorName AS "SensorName",
                s.SensorCode AS "SensorCode",
                s.SensorType AS "SensorType",
                s.Unit AS "Unit",

                r.RoomId AS "RoomId",
                r.RoomName AS "RoomName",

                c.IsOnline AS "IsOnline",

                latest.SensorValue AS "SensorValue",
                latest.RecordedAt AS "RecordedAt"

            FROM Sensors s

            JOIN Controllers c
                ON s.ControllerId = c.ControllerId

            JOIN Rooms r
                ON c.RoomId = r.RoomId

            LEFT JOIN LATERAL (
                SELECT
                    sr.SensorValue,
                    sr.RecordedAt
                FROM SensorReadings sr
                WHERE sr.SensorId = s.SensorId
                ORDER BY
                    sr.RecordedAt DESC,
                    sr.ReadingId DESC
                LIMIT 1
            ) latest ON true

            WHERE s.SensorId = $1
    `, [sensorId]);

    return result.rows[0] || null;
}

// ================= DASHBOARD =================

async function getDashboard() {

    const pool = await getPool();

    const result = await pool.query(`
        SELECT

            (SELECT COUNT(*)::double precision FROM Rooms)
                AS "TotalRooms",

            (SELECT COUNT(*)::double precision FROM Controllers)
                AS "TotalControllers",

            (SELECT COUNT(*)::double precision FROM Controllers
             WHERE IsOnline = true)
                AS "OnlineControllers",

            (SELECT COUNT(*)::double precision FROM Controllers
             WHERE IsOnline = false)
                AS "OfflineControllers",

            (SELECT COUNT(*)::double precision FROM Devices)
                AS "TotalDevices",

            (SELECT COUNT(*)::double precision
             FROM Devices d
             JOIN DeviceStates ds
                 ON d.DeviceId = ds.DeviceId
             JOIN Controllers c
                 ON d.ControllerId = c.ControllerId
             WHERE ds.StateValue = true
               AND c.IsOnline = true
               AND d.DeviceType IN
                   ('LIGHT', 'FAN', 'PUMP'))
                AS "ActiveDevices",

            (SELECT COUNT(*)::double precision FROM Sensors)
                AS "TotalSensors",

            (SELECT COUNT(*)::double precision FROM Alerts
             WHERE IsActive = true)
                AS "ActiveAlerts",

            (SELECT COUNT(*)::double precision FROM Alerts
             WHERE IsRead = false)
                AS "UnreadAlerts"
    `);

    return result.rows[0];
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
