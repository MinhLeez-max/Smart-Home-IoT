
const {
    sql,
    getPool
} = require('../config/database');

// ================= CONTROLLERS =================

async function getController(controllerCode) {

    const pool = await getPool();

    const result = await pool.request()
        .input('code', sql.VarChar(50), controllerCode)
        .query(`
            SELECT *
            FROM Controllers
            WHERE ControllerCode = @code
        `);

    return result.recordset[0] || null;
}

async function updateController(
    controllerId,
    online,
    mode = null,
    lastSeen = null
) {

    const pool = await getPool();

    await pool.request()
        .input('id', sql.Int, controllerId)
        .input('online', sql.Bit, online)
        .input('mode', sql.VarChar(10), mode)
        .input('lastSeen', sql.DateTime2, lastSeen)
        .query(`
            UPDATE Controllers
            SET IsOnline = @online,
                Mode = COALESCE(@mode, Mode),
                LastSeen = COALESCE(@lastSeen, LastSeen)
            WHERE ControllerId = @id
        `);
}

async function markAllOffline() {

    const pool = await getPool();

    await pool.request().query(`
        UPDATE Controllers
        SET IsOnline = 0
    `);
}

// ================= SENSORS =================

async function getSensors(controllerId) {

    const pool = await getPool();

    const result = await pool.request()
        .input('id', sql.Int, controllerId)
        .query(`
            SELECT SensorId, SensorCode
            FROM Sensors
            WHERE ControllerId = @id
        `);

    return result.recordset;
}

async function saveSensorReading(
    sensorId,
    value,
    recordedAt
) {

    const pool = await getPool();

    await pool.request()
        .input('sensorId', sql.Int, sensorId)
        .input('value', sql.Float, value)
        .input('recordedAt', sql.DateTime2, recordedAt)
        .query(`
            INSERT INTO SensorReadings
                (SensorId, SensorValue, RecordedAt)
            VALUES
                (@sensorId, @value, @recordedAt)
        `);
}

// ================= DEVICES =================

async function getDevices(controllerId) {

    const pool = await getPool();

    const result = await pool.request()
        .input('id', sql.Int, controllerId)
        .query(`
            SELECT DeviceId, DeviceCode
            FROM Devices
            WHERE ControllerId = @id
        `);

    return result.recordset;
}

async function updateDeviceState(
    deviceId,
    newState,
    source = 'ESP32',
    retained = false
) {

    const pool = await getPool();

    const result = await pool.request()
        .input('deviceId', sql.Int, deviceId)
        .input('newState', sql.Bit, newState)
        .input('source', sql.VarChar(30), source)
        .input('retained', sql.Bit, retained)
        .query(`
            SET XACT_ABORT ON;

            BEGIN TRANSACTION;

            DECLARE @oldState BIT;
            DECLARE @changed BIT = 0;

            SELECT @oldState = StateValue
            FROM DeviceStates WITH (UPDLOCK, HOLDLOCK)
            WHERE DeviceId = @deviceId;

            IF NOT EXISTS (
                SELECT 1
                FROM DeviceStates
                WHERE DeviceId = @deviceId
            )
            BEGIN

                INSERT INTO DeviceStates
                    (DeviceId, StateValue, UpdatedAt)
                VALUES
                    (@deviceId, @newState,
                     SYSUTCDATETIME());

                SET @changed = 1;

            END
            ELSE IF @oldState IS NULL
                 OR @oldState <> @newState
            BEGIN

                UPDATE DeviceStates
                SET StateValue = @newState,
                    UpdatedAt = SYSUTCDATETIME()
                WHERE DeviceId = @deviceId;

                SET @changed = 1;

            END;

            IF @changed = 1
               AND @oldState IS NOT NULL
               AND @retained = 0
            BEGIN

                INSERT INTO DeviceLogs
                    (DeviceId, OldState,
                     NewState, Source)
                VALUES
                    (@deviceId, @oldState,
                     @newState, @source);

            END;

            COMMIT TRANSACTION;

            SELECT @changed AS Changed;
        `);

    return Boolean(result.recordset[0].Changed);
}

// ================= ALERTS =================

async function saveAlert(controllerId, data) {

    const pool = await getPool();

    const severity = [
        'GAS_LEAK',
        'HIGH_TEMPERATURE',
        'INTRUSION'
    ].includes(data.type)
        ? 'DANGER'
        : 'WARNING';

    await pool.request()
        .input('id', sql.Int, controllerId)
        .input('type', sql.VarChar(50), data.type)
        .input('message', sql.NVarChar(500), data.message)
        .input('severity', sql.VarChar(20), severity)
        .input('active', sql.Bit, data.active)
        .query(`
            SET XACT_ABORT ON;

            BEGIN TRANSACTION;

            IF @active = 1
            BEGIN

                -- Dong canh bao cu neu doi loai
                UPDATE Alerts
                SET IsActive = 0,
                    ResolvedAt = SYSUTCDATETIME()
                WHERE ControllerId = @id
                  AND IsActive = 1
                  AND AlertType <> @type;

                IF NOT EXISTS (
                    SELECT 1
                    FROM Alerts WITH (UPDLOCK, HOLDLOCK)
                    WHERE ControllerId = @id
                      AND AlertType = @type
                      AND IsActive = 1
                )
                BEGIN

                    INSERT INTO Alerts
                        (ControllerId, AlertType,
                         Message, Severity, IsActive)
                    VALUES
                        (@id, @type, @message,
                         @severity, 1);

                END;

            END
            ELSE
            BEGIN

                UPDATE Alerts
                SET IsActive = 0,
                    ResolvedAt = SYSUTCDATETIME()
                WHERE ControllerId = @id
                  AND IsActive = 1;

            END;

            COMMIT TRANSACTION;
        `);
}

// ================= ACCESS LOGS =================

async function saveAccessLog(controllerId, data) {

    const pool = await getPool();

    await pool.request()
        .input('id', sql.Int, controllerId)
        .input('eventType', sql.VarChar(50), data.type)
        .input('source', sql.VarChar(30), data.source)
        .input('locked', sql.Bit, data.locked)
        .input('attempts', sql.Int, data.failedAttempts)
        .query(`
            INSERT INTO AccessLogs
                (ControllerId, EventType,
                 Source, IsLocked, FailedAttempts)
            VALUES
                (@id, @eventType,
                 @source, @locked, @attempts)
        `);
}

module.exports = {
    getController,
    updateController,
    markAllOffline,
    getSensors,
    saveSensorReading,
    getDevices,
    updateDeviceState,
    saveAlert,
    saveAccessLog
};
