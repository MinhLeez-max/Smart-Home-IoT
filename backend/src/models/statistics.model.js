
const {
    sql,
    getPool
} = require('../config/database');

// ================= OVERVIEW =================

async function getOverview() {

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

            (SELECT COUNT(*) FROM Devices)
                AS TotalDevices,

            (SELECT COUNT(*)
             FROM DeviceStates ds
             JOIN Devices d
                ON ds.DeviceId = d.DeviceId
             WHERE ds.StateValue = 1
               AND d.DeviceCode IN ('light', 'fan', 'pump'))
                AS ActiveAppliances,

            (SELECT COUNT(*) FROM Sensors)
                AS TotalSensors,

            (SELECT COUNT(*) FROM Alerts
             WHERE IsActive = 1)
                AS ActiveAlerts,

            (SELECT COUNT(*) FROM Alerts
             WHERE IsRead = 0)
                AS UnreadAlerts,

            (SELECT COUNT_BIG(*) FROM DeviceLogs
             WHERE CreatedAt >= DATEADD(
                HOUR, -24, SYSUTCDATETIME()
             ))
                AS DeviceActions24h,

            (SELECT COUNT_BIG(*) FROM AccessLogs
             WHERE CreatedAt >= DATEADD(
                HOUR, -24, SYSUTCDATETIME()
             ))
                AS AccessEvents24h;
    `);

    return result.recordset[0];
}

// ================= SENSOR INFORMATION =================

async function getSensor(sensorId) {

    const pool = await getPool();

    const result = await pool.request()
        .input('id', sql.Int, sensorId)
        .query(`

            SELECT
                s.SensorId,
                s.SensorName,
                s.SensorCode,
                s.SensorType,
                s.Unit,
                r.RoomName,
                r.RoomCode

            FROM Sensors s

            JOIN Controllers c
                ON s.ControllerId = c.ControllerId

            JOIN Rooms r
                ON c.RoomId = r.RoomId

            WHERE s.SensorId = @id
        `);

    return result.recordset[0] || null;
}

// ================= SENSOR HISTORY =================

async function getSensorHistory(
    sensorId,
    time,
    pagination
) {

    const pool = await getPool();

    const result = await pool.request()

        .input('id', sql.Int, sensorId)

        .input('from', sql.DateTime2, time.from)

        .input('to', sql.DateTime2, time.to)

        .input('offset', sql.Int, pagination.offset)

        .input('limit', sql.Int, pagination.limit)

        .query(`

            SELECT COUNT_BIG(*) AS Total

            FROM SensorReadings

            WHERE SensorId = @id
              AND RecordedAt >= @from
              AND RecordedAt < @to;

            SELECT
                ReadingId,
                SensorId,
                SensorValue,
                RecordedAt

            FROM SensorReadings

            WHERE SensorId = @id
              AND RecordedAt >= @from
              AND RecordedAt < @to

            ORDER BY RecordedAt DESC,
                     ReadingId DESC

            OFFSET @offset ROWS

            FETCH NEXT @limit ROWS ONLY;
        `);

    return {

        total: Number(
            result.recordsets[0][0].Total
        ),

        data: result.recordsets[1]
    };
}

// ================= SENSOR STATISTICS =================

async function getSensorStatistics(sensorId, time) {

    const pool = await getPool();

    const result = await pool.request()

        .input('id', sql.Int, sensorId)

        .input('from', sql.DateTime2, time.from)

        .input('to', sql.DateTime2, time.to)

        .input(
            'bucket',
            sql.Int,
            time.bucketMinutes
        )

        .query(`

            SELECT

                COUNT_BIG(*) AS TotalReadings,

                ROUND(AVG(SensorValue), 2)
                    AS AverageValue,

                MIN(SensorValue)
                    AS MinValue,

                MAX(SensorValue)
                    AS MaxValue

            FROM SensorReadings

            WHERE SensorId = @id
              AND RecordedAt >= @from
              AND RecordedAt < @to;

            WITH BucketData AS (

                SELECT

                    DATEADD(
                        MINUTE,
                        (
                            DATEDIFF(
                                MINUTE,
                                '20000101',
                                RecordedAt
                            ) / @bucket
                        ) * @bucket,
                        CAST('20000101' AS DATETIME2)
                    ) AS BucketTime,

                    SensorValue

                FROM SensorReadings

                WHERE SensorId = @id
                  AND RecordedAt >= @from
                  AND RecordedAt < @to
            )

            SELECT

                BucketTime,

                ROUND(AVG(SensorValue), 2)
                    AS AverageValue,

                MIN(SensorValue)
                    AS MinValue,

                MAX(SensorValue)
                    AS MaxValue,

                COUNT_BIG(*)
                    AS TotalReadings

            FROM BucketData

            GROUP BY BucketTime

            ORDER BY BucketTime ASC;
        `);

    return {

        summary: result.recordsets[0][0],

        chart: result.recordsets[1]
    };
}

// ================= DEVICE HISTORY =================

async function getDeviceHistory(filters, pagination) {

    const pool = await getPool();

    const result = await pool.request()

        .input(
            'deviceId',
            sql.Int,
            filters.deviceId
        )

        .input(
            'roomId',
            sql.Int,
            filters.roomId
        )

        .input('from', sql.DateTime2, filters.from)

        .input('to', sql.DateTime2, filters.to)

        .input('offset', sql.Int, pagination.offset)

        .input('limit', sql.Int, pagination.limit)

        .query(`

            SELECT COUNT_BIG(*) AS Total

            FROM DeviceLogs dl

            JOIN Devices d
                ON dl.DeviceId = d.DeviceId

            JOIN Controllers c
                ON d.ControllerId = c.ControllerId

            WHERE (@deviceId IS NULL
                   OR d.DeviceId = @deviceId)

              AND (@roomId IS NULL
                   OR c.RoomId = @roomId)

              AND dl.CreatedAt >= @from
              AND dl.CreatedAt < @to;

            SELECT

                dl.LogId,
                dl.DeviceId,
                d.DeviceName,
                d.DeviceCode,
                r.RoomName,
                r.RoomCode,
                dl.OldState,
                dl.NewState,
                dl.Source,
                dl.UserId,
                u.FullName,
                dl.CreatedAt

            FROM DeviceLogs dl

            JOIN Devices d
                ON dl.DeviceId = d.DeviceId

            JOIN Controllers c
                ON d.ControllerId = c.ControllerId

            JOIN Rooms r
                ON c.RoomId = r.RoomId

            LEFT JOIN Users u
                ON dl.UserId = u.UserId

            WHERE (@deviceId IS NULL
                   OR d.DeviceId = @deviceId)

              AND (@roomId IS NULL
                   OR c.RoomId = @roomId)

              AND dl.CreatedAt >= @from
              AND dl.CreatedAt < @to

            ORDER BY dl.CreatedAt DESC,
                     dl.LogId DESC

            OFFSET @offset ROWS

            FETCH NEXT @limit ROWS ONLY;
        `);

    return {

        total: Number(
            result.recordsets[0][0].Total
        ),

        data: result.recordsets[1]
    };
}

// ================= ACCESS HISTORY =================

async function getAccessHistory(filters, pagination) {

    const pool = await getPool();

    const result = await pool.request()

        .input(
            'eventType',
            sql.VarChar(50),
            filters.eventType
        )

        .input('from', sql.DateTime2, filters.from)

        .input('to', sql.DateTime2, filters.to)

        .input('offset', sql.Int, pagination.offset)

        .input('limit', sql.Int, pagination.limit)

        .query(`

            SELECT COUNT_BIG(*) AS Total

            FROM AccessLogs

            WHERE (@eventType IS NULL
                   OR EventType = @eventType)

              AND CreatedAt >= @from
              AND CreatedAt < @to;

            SELECT

                al.LogId,
                al.ControllerId,
                c.ControllerCode,
                r.RoomName,
                al.EventType,
                al.Source,
                al.IsLocked,
                al.FailedAttempts,
                al.UserId,
                u.FullName,
                al.CreatedAt

            FROM AccessLogs al

            JOIN Controllers c
                ON al.ControllerId = c.ControllerId

            JOIN Rooms r
                ON c.RoomId = r.RoomId

            LEFT JOIN Users u
                ON al.UserId = u.UserId

            WHERE (@eventType IS NULL
                   OR al.EventType = @eventType)

              AND al.CreatedAt >= @from
              AND al.CreatedAt < @to

            ORDER BY al.CreatedAt DESC,
                     al.LogId DESC

            OFFSET @offset ROWS

            FETCH NEXT @limit ROWS ONLY;
        `);

    return {

        total: Number(
            result.recordsets[0][0].Total
        ),

        data: result.recordsets[1]
    };
}

// ================= GET ALERTS =================

async function getAlerts(filters, pagination) {

    const pool = await getPool();

    const result = await pool.request()

        .input('roomId', sql.Int, filters.roomId)

        .input('isActive', sql.Bit, filters.isActive)

        .input('isRead', sql.Bit, filters.isRead)

        .input(
            'severity',
            sql.VarChar(20),
            filters.severity
        )

        .input('offset', sql.Int, pagination.offset)

        .input('limit', sql.Int, pagination.limit)

        .query(`

            SELECT COUNT_BIG(*) AS Total

            FROM Alerts a

            JOIN Controllers c
                ON a.ControllerId = c.ControllerId

            WHERE (@roomId IS NULL
                   OR c.RoomId = @roomId)

              AND (@isActive IS NULL
                   OR a.IsActive = @isActive)

              AND (@isRead IS NULL
                   OR a.IsRead = @isRead)

              AND (@severity IS NULL
                   OR a.Severity = @severity);

            SELECT

                a.AlertId,
                a.ControllerId,
                c.ControllerCode,
                r.RoomId,
                r.RoomName,
                r.RoomCode,
                a.AlertType,
                a.Message,
                a.Severity,
                a.IsActive,
                a.IsRead,
                a.CreatedAt,
                a.ResolvedAt

            FROM Alerts a

            JOIN Controllers c
                ON a.ControllerId = c.ControllerId

            JOIN Rooms r
                ON c.RoomId = r.RoomId

            WHERE (@roomId IS NULL
                   OR c.RoomId = @roomId)

              AND (@isActive IS NULL
                   OR a.IsActive = @isActive)

              AND (@isRead IS NULL
                   OR a.IsRead = @isRead)

              AND (@severity IS NULL
                   OR a.Severity = @severity)

            ORDER BY a.CreatedAt DESC,
                     a.AlertId DESC

            OFFSET @offset ROWS

            FETCH NEXT @limit ROWS ONLY;
        `);

    return {

        total: Number(
            result.recordsets[0][0].Total
        ),

        data: result.recordsets[1]
    };
}

// ================= ALERT SUMMARY =================

async function getAlertSummary() {

    const pool = await getPool();

    const result = await pool.request().query(`

        SELECT

            COUNT_BIG(*) AS TotalAlerts,

            COUNT_BIG(
                CASE WHEN IsActive = 1 THEN 1 END
            ) AS ActiveAlerts,

            COUNT_BIG(
                CASE WHEN IsRead = 0 THEN 1 END
            ) AS UnreadAlerts,

            COUNT_BIG(
                CASE WHEN Severity = 'DANGER'
                     AND IsActive = 1 THEN 1 END
            ) AS DangerAlerts,

            COUNT_BIG(
                CASE WHEN Severity = 'WARNING'
                     AND IsActive = 1 THEN 1 END
            ) AS WarningAlerts

        FROM Alerts;

        SELECT

            r.RoomId,
            r.RoomName,
            r.RoomCode,

            COUNT_BIG(a.AlertId)
                AS TotalAlerts,

            COUNT_BIG(
                CASE WHEN a.IsActive = 1 THEN 1 END
            ) AS ActiveAlerts,

            COUNT_BIG(
                CASE WHEN a.IsRead = 0 THEN 1 END
            ) AS UnreadAlerts

        FROM Rooms r

        LEFT JOIN Controllers c
            ON r.RoomId = c.RoomId

        LEFT JOIN Alerts a
            ON c.ControllerId = a.ControllerId

        GROUP BY
            r.RoomId,
            r.RoomName,
            r.RoomCode

        ORDER BY r.RoomId;
    `);

    return {

        summary: result.recordsets[0][0],

        byRoom: result.recordsets[1]
    };
}

// ================= MARK ALERT AS READ =================

async function markAlertAsRead(alertId) {

    const pool = await getPool();

    const result = await pool.request()

        .input('id', sql.BigInt, alertId)

        .query(`

            UPDATE Alerts

            SET IsRead = 1

            WHERE AlertId = @id;
        `);

    return result.rowsAffected[0] > 0;
}

// ================= READ ALL ALERTS =================

async function markAllAlertsAsRead() {

    const pool = await getPool();

    const result = await pool.request().query(`

        UPDATE Alerts

        SET IsRead = 1

        WHERE IsRead = 0;
    `);

    return result.rowsAffected[0];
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