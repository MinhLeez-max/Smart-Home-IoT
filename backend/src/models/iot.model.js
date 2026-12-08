
const { getPool, withTransaction } = require('../config/database');

// ================= CONTROLLERS =================

async function getController(controllerCode) {

    const pool = await getPool();

    const result = await pool.query(`
            SELECT ControllerId AS "ControllerId", RoomId AS "RoomId", ControllerCode AS "ControllerCode", ControllerName AS "ControllerName",
                   MqttTopic AS "MqttTopic", IsOnline AS "IsOnline", Mode AS "Mode", LastSeen AS "LastSeen"
            FROM Controllers
            WHERE ControllerCode = $1
    `, [controllerCode]);

    return result.rows[0] || null;
}

async function updateController(
    controllerId,
    online,
    mode = null,
    lastSeen = null
) {

    const pool = await getPool();

    await pool.query(`
            UPDATE Controllers
            SET IsOnline = $2,
                Mode = COALESCE($3, Mode),
                LastSeen = COALESCE($4, LastSeen)
            WHERE ControllerId = $1
    `, [controllerId, online, mode, lastSeen]);
}

async function markAllOffline() {

    const pool = await getPool();

    await pool.query(`
        UPDATE Controllers
        SET IsOnline = false
    `);
}

// ================= SENSORS =================

async function getSensors(controllerId) {

    const pool = await getPool();

    const result = await pool.query(`
            SELECT SensorId AS "SensorId", SensorCode AS "SensorCode", SensorType AS "SensorType"
            FROM Sensors
            WHERE ControllerId = $1
    `, [controllerId]);

    return result.rows;
}

async function saveSensorReading(
    sensorId,
    value,
    recordedAt
) {

    const pool = await getPool();

    await pool.query(`
            INSERT INTO SensorReadings
                (SensorId, SensorValue, RecordedAt)
            VALUES
                ($1, $2, $3)
    `, [sensorId, value, recordedAt]);
}

// ================= DEVICES =================

async function getDevices(controllerId) {

    const pool = await getPool();

    const result = await pool.query(`
            SELECT DeviceId AS "DeviceId", DeviceCode AS "DeviceCode"
            FROM Devices
            WHERE ControllerId = $1
    `, [controllerId]);

    return result.rows;
}

async function updateDeviceState(
    deviceId,
    newState,
    source = 'ESP32',
    retained = false
) {

    return withTransaction(async client => {
        // Lock the parent row even when the initial state has not been inserted.
        await client.query('SELECT DeviceId FROM Devices WHERE DeviceId = $1 FOR UPDATE', [deviceId]);

        const { rows: [state] } = await client.query(
            'SELECT StateValue AS "StateValue" FROM DeviceStates WHERE DeviceId = $1',
            [deviceId]
        );
        const oldState = state?.StateValue ?? null;

        if (oldState !== null && oldState === newState) return { changed: false, transition: false };

        await client.query(`
            INSERT INTO DeviceStates (DeviceId, StateValue, UpdatedAt)
            VALUES ($1, $2, now())
            ON CONFLICT (DeviceId) DO UPDATE
            SET StateValue = EXCLUDED.StateValue, UpdatedAt = EXCLUDED.UpdatedAt
        `, [deviceId, newState]);

        const transition = oldState !== null && !retained;
        if (transition) {
            await client.query(`
                INSERT INTO DeviceLogs (DeviceId, OldState, NewState, Source)
                VALUES ($1, $2, $3, $4)
            `, [deviceId, oldState, newState, source]);
        }

        return { changed: true, transition };
    });
}

// ================= ALERTS =================

async function saveAlert(controllerId, data) {

    const severity = [
        'GAS_LEAK',
        'HIGH_TEMPERATURE',
        'INTRUSION'
    ].includes(data.type)
        ? 'DANGER'
        : 'WARNING';

    return withTransaction(async client => {
        await client.query(
            'SELECT ControllerId FROM Controllers WHERE ControllerId = $1 FOR UPDATE',
            [controllerId]
        );

        await client.query(`
            UPDATE Alerts
            SET IsActive = false, ResolvedAt = now()
            WHERE ControllerId = $1 AND IsActive
              AND (NOT $2::boolean OR AlertType <> $3)
        `, [controllerId, data.active, data.type]);

        if (data.active) {
            const result = await client.query(`
                INSERT INTO Alerts (ControllerId, AlertType, Message, Severity)
                VALUES ($1, $2, $3, $4)
                ON CONFLICT (ControllerId) WHERE IsActive DO NOTHING
            `, [controllerId, data.type, data.message, severity]);
            return result.rowCount === 1;
        }
        return false;
    });
}

// ================= ACCESS LOGS =================

async function saveAccessLog(controllerId, data) {

    const pool = await getPool();

    await pool.query(`
            INSERT INTO AccessLogs
                (ControllerId, EventType,
                 Source, IsLocked, FailedAttempts)
            VALUES
                ($1, $2,
                 $3, $4, $5)
    `, [controllerId, data.type, data.source, data.locked, data.failedAttempts]);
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
