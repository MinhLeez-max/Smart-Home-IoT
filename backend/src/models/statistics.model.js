
const { getPool } = require('../config/database');

// ================= OVERVIEW =================

async function getOverview() {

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

            (SELECT COUNT(*)::double precision FROM Devices)
                AS "TotalDevices",

            (SELECT COUNT(*)::double precision
             FROM DeviceStates ds
             JOIN Devices d
                ON ds.DeviceId = d.DeviceId
             WHERE ds.StateValue = true
               AND d.DeviceCode IN ('light', 'fan', 'pump'))
                AS "ActiveAppliances",

            (SELECT COUNT(*)::double precision FROM Sensors)
                AS "TotalSensors",

            (SELECT COUNT(*)::double precision FROM Alerts
             WHERE IsActive = true)
                AS "ActiveAlerts",

            (SELECT COUNT(*)::double precision FROM Alerts
             WHERE IsRead = false)
                AS "UnreadAlerts",

            (SELECT COUNT(*)::double precision FROM DeviceLogs
             WHERE CreatedAt >= now() - interval '24 hours')
                AS "DeviceActions24h",

            (SELECT COUNT(*)::double precision FROM AccessLogs
             WHERE CreatedAt >= now() - interval '24 hours')
                AS "AccessEvents24h"
    `);

    return result.rows[0];
}

// ================= SENSOR INFORMATION =================

async function getSensor(sensorId) {

    const pool = await getPool();

    const result = await pool.query(`

            SELECT
                s.SensorId AS "SensorId",
                s.SensorName AS "SensorName",
                s.SensorCode AS "SensorCode",
                s.SensorType AS "SensorType",
                s.Unit AS "Unit",
                r.RoomName AS "RoomName",
                r.RoomCode AS "RoomCode"

            FROM Sensors s

            JOIN Controllers c
                ON s.ControllerId = c.ControllerId

            JOIN Rooms r
                ON c.RoomId = r.RoomId

            WHERE s.SensorId = $1
    `, [sensorId]);

    return result.rows[0] || null;
}

// ================= SENSOR HISTORY =================

async function getSensorHistory(
    sensorId,
    time,
    pagination
) {

    const pool = await getPool();

    const result = await Promise.all([
        pool.query(`

            SELECT COUNT(*)::double precision AS "Total"

            FROM SensorReadings

            WHERE SensorId = $1
              AND RecordedAt >= $2
              AND RecordedAt < $3
        `, [sensorId, time.from, time.to]),
        pool.query(`
            SELECT
                ReadingId AS "ReadingId",
                SensorId AS "SensorId",
                SensorValue AS "SensorValue",
                RecordedAt AS "RecordedAt"

            FROM SensorReadings

            WHERE SensorId = $1
              AND RecordedAt >= $2
              AND RecordedAt < $3

            ORDER BY RecordedAt DESC,
                     ReadingId DESC

            LIMIT $5 OFFSET $4
        `, [sensorId, time.from, time.to, pagination.offset, pagination.limit])
    ]);

    return {

        total: Number(
            result[0].rows[0].Total
        ),

        data: result[1].rows
    };
}

// ================= SENSOR STATISTICS =================

async function getSensorStatistics(sensorId, time) {

    const pool = await getPool();

    const result = await Promise.all([
        pool.query(`

            SELECT

                COUNT(*)::double precision AS "TotalReadings",

                ROUND(AVG(SensorValue)::numeric, 2)::double precision
                    AS "AverageValue",

                MIN(SensorValue)
                    AS "MinValue",

                MAX(SensorValue)
                    AS "MaxValue"

            FROM SensorReadings

            WHERE SensorId = $1
              AND RecordedAt >= $2
              AND RecordedAt < $3
        `, [sensorId, time.from, time.to]),
        pool.query(`
            WITH BucketData AS (

                SELECT

                    date_bin(
                        $4::integer * interval '1 minute',
                        RecordedAt,
                        timestamptz '2000-01-01 00:00:00+00'
                    ) AS BucketTime,

                    SensorValue

                FROM SensorReadings

                WHERE SensorId = $1
                  AND RecordedAt >= $2
                  AND RecordedAt < $3
            )

            SELECT

                BucketTime AS "BucketTime",

                ROUND(AVG(SensorValue)::numeric, 2)::double precision
                    AS "AverageValue",

                MIN(SensorValue)
                    AS "MinValue",

                MAX(SensorValue)
                    AS "MaxValue",

                COUNT(*)::double precision
                    AS "TotalReadings"

            FROM BucketData

            GROUP BY BucketTime

            ORDER BY BucketTime ASC
        `, [sensorId, time.from, time.to, time.bucketMinutes])
    ]);

    return {

        summary: result[0].rows[0],

        chart: result[1].rows
    };
}

// ================= DEVICE HISTORY =================

async function getDeviceHistory(filters, pagination) {

    const pool = await getPool();

    const result = await Promise.all([
        pool.query(`

            SELECT COUNT(*)::double precision AS "Total"

            FROM DeviceLogs dl

            JOIN Devices d
                ON dl.DeviceId = d.DeviceId

            JOIN Controllers c
                ON d.ControllerId = c.ControllerId

            WHERE ($1::integer IS NULL
                   OR d.DeviceId = $1::integer)

              AND ($2::integer IS NULL
                   OR c.RoomId = $2::integer)

              AND dl.CreatedAt >= $3
              AND dl.CreatedAt < $4
        `, [filters.deviceId, filters.roomId, filters.from, filters.to]),
        pool.query(`
            SELECT

                dl.LogId AS "LogId",
                dl.DeviceId AS "DeviceId",
                d.DeviceName AS "DeviceName",
                d.DeviceCode AS "DeviceCode",
                r.RoomName AS "RoomName",
                r.RoomCode AS "RoomCode",
                dl.OldState AS "OldState",
                dl.NewState AS "NewState",
                dl.Source AS "Source",
                dl.UserId AS "UserId",
                u.FullName AS "FullName",
                dl.CreatedAt AS "CreatedAt"

            FROM DeviceLogs dl

            JOIN Devices d
                ON dl.DeviceId = d.DeviceId

            JOIN Controllers c
                ON d.ControllerId = c.ControllerId

            JOIN Rooms r
                ON c.RoomId = r.RoomId

            LEFT JOIN Users u
                ON dl.UserId = u.UserId

            WHERE ($1::integer IS NULL
                   OR d.DeviceId = $1::integer)

              AND ($2::integer IS NULL
                   OR c.RoomId = $2::integer)

              AND dl.CreatedAt >= $3
              AND dl.CreatedAt < $4

            ORDER BY dl.CreatedAt DESC,
                     dl.LogId DESC

            LIMIT $6 OFFSET $5
        `, [filters.deviceId, filters.roomId, filters.from, filters.to, pagination.offset, pagination.limit])
    ]);

    return {

        total: Number(
            result[0].rows[0].Total
        ),

        data: result[1].rows
    };
}

// ================= ACCESS HISTORY =================

async function getAccessHistory(filters, pagination) {

    const pool = await getPool();

    const result = await Promise.all([
        pool.query(`

            SELECT COUNT(*)::double precision AS "Total"

            FROM AccessLogs

            WHERE ($1::text IS NULL
                   OR EventType = $1::text)

              AND CreatedAt >= $2
              AND CreatedAt < $3
        `, [filters.eventType, filters.from, filters.to]),
        pool.query(`
            SELECT

                al.LogId AS "LogId",
                al.ControllerId AS "ControllerId",
                c.ControllerCode AS "ControllerCode",
                r.RoomName AS "RoomName",
                al.EventType AS "EventType",
                al.Source AS "Source",
                al.IsLocked AS "IsLocked",
                al.FailedAttempts AS "FailedAttempts",
                al.UserId AS "UserId",
                u.FullName AS "FullName",
                al.CreatedAt AS "CreatedAt"

            FROM AccessLogs al

            JOIN Controllers c
                ON al.ControllerId = c.ControllerId

            JOIN Rooms r
                ON c.RoomId = r.RoomId

            LEFT JOIN Users u
                ON al.UserId = u.UserId

            WHERE ($1::text IS NULL
                   OR al.EventType = $1::text)

              AND al.CreatedAt >= $2
              AND al.CreatedAt < $3

            ORDER BY al.CreatedAt DESC,
                     al.LogId DESC

            LIMIT $5 OFFSET $4
        `, [filters.eventType, filters.from, filters.to, pagination.offset, pagination.limit])
    ]);

    return {

        total: Number(
            result[0].rows[0].Total
        ),

        data: result[1].rows
    };
}

// ================= GET ALERTS =================

async function getAlerts(filters, pagination) {

    const pool = await getPool();

    const result = await Promise.all([
        pool.query(`

            SELECT COUNT(*)::double precision AS "Total"

            FROM Alerts a

            JOIN Controllers c
                ON a.ControllerId = c.ControllerId

            WHERE ($1::integer IS NULL
                   OR c.RoomId = $1::integer)

              AND ($2::boolean IS NULL
                   OR a.IsActive = $2::boolean)

              AND ($3::boolean IS NULL
                   OR a.IsRead = $3::boolean)

              AND ($4::text IS NULL
                   OR a.Severity = $4::text)
        `, [filters.roomId, filters.isActive, filters.isRead, filters.severity]),
        pool.query(`
            SELECT

                a.AlertId AS "AlertId",
                a.ControllerId AS "ControllerId",
                c.ControllerCode AS "ControllerCode",
                r.RoomId AS "RoomId",
                r.RoomName AS "RoomName",
                r.RoomCode AS "RoomCode",
                a.AlertType AS "AlertType",
                a.Message AS "Message",
                a.Severity AS "Severity",
                a.IsActive AS "IsActive",
                a.IsRead AS "IsRead",
                a.CreatedAt AS "CreatedAt",
                a.ResolvedAt AS "ResolvedAt"

            FROM Alerts a

            JOIN Controllers c
                ON a.ControllerId = c.ControllerId

            JOIN Rooms r
                ON c.RoomId = r.RoomId

            WHERE ($1::integer IS NULL
                   OR c.RoomId = $1::integer)

              AND ($2::boolean IS NULL
                   OR a.IsActive = $2::boolean)

              AND ($3::boolean IS NULL
                   OR a.IsRead = $3::boolean)

              AND ($4::text IS NULL
                   OR a.Severity = $4::text)

            ORDER BY a.CreatedAt DESC,
                     a.AlertId DESC

            LIMIT $6 OFFSET $5
        `, [filters.roomId, filters.isActive, filters.isRead, filters.severity, pagination.offset, pagination.limit])
    ]);

    return {

        total: Number(
            result[0].rows[0].Total
        ),

        data: result[1].rows
    };
}

// ================= ALERT SUMMARY =================

async function getAlertSummary() {

    const pool = await getPool();

    const result = await Promise.all([
        pool.query(`

        SELECT

            COUNT(*)::double precision AS "TotalAlerts",

            COUNT(
                CASE WHEN IsActive = true THEN 1 END
            )::double precision AS "ActiveAlerts",

            COUNT(
                CASE WHEN IsRead = false THEN 1 END
            )::double precision AS "UnreadAlerts",

            COUNT(
                CASE WHEN Severity = 'DANGER'
                     AND IsActive = true THEN 1 END
            )::double precision AS "DangerAlerts",

            COUNT(
                CASE WHEN Severity = 'WARNING'
                     AND IsActive = true THEN 1 END
            )::double precision AS "WarningAlerts"

        FROM Alerts
        `),
        pool.query(`
            SELECT

            r.RoomId AS "RoomId",
            r.RoomName AS "RoomName",
            r.RoomCode AS "RoomCode",

            COUNT(a.AlertId)::double precision
                AS "TotalAlerts",

            COUNT(
                CASE WHEN a.IsActive = true THEN 1 END
            )::double precision AS "ActiveAlerts",

            COUNT(
                CASE WHEN a.IsRead = false THEN 1 END
            )::double precision AS "UnreadAlerts"

        FROM Rooms r

        LEFT JOIN Controllers c
            ON r.RoomId = c.RoomId

        LEFT JOIN Alerts a
            ON c.ControllerId = a.ControllerId

        GROUP BY
            r.RoomId,
            r.RoomName,
            r.RoomCode

        ORDER BY r.RoomId
        `)
    ]);

    return {

        summary: result[0].rows[0],

        byRoom: result[1].rows
    };
}

// ================= MARK ALERT AS READ =================

async function markAlertAsRead(alertId) {

    const pool = await getPool();

    const result = await pool.query(`

            UPDATE Alerts

            SET IsRead = true

            WHERE AlertId = $1
    `, [alertId]);

    return result.rowCount > 0;
}

// ================= READ ALL ALERTS =================

async function markAllAlertsAsRead() {

    const pool = await getPool();

    const result = await pool.query(`

        UPDATE Alerts

        SET IsRead = true

        WHERE IsRead = false
    `);

    return result.rowCount;
}

module.exports = {

    getOverview,

    getSensor,

    getSensorHistory,

    getSensorStatistics,

    getDeviceHistory,

    getAccessHistory,

    getAlerts,

    getAlertSummary,

    markAlertAsRead,

    markAllAlertsAsRead
};
