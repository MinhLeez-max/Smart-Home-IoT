
const { getPool } = require('../config/database');

// ================= GET DEVICE =================

async function getDeviceForControl(deviceId) {

    const pool = await getPool();

    const result = await pool.query(`
            SELECT
                d.DeviceId AS "DeviceId",
                d.DeviceName AS "DeviceName",
                d.DeviceCode AS "DeviceCode",
                d.DeviceType AS "DeviceType",
                d.IsControllable AS "IsControllable",

                c.ControllerId AS "ControllerId",
                c.ControllerCode AS "ControllerCode",
                c.MqttTopic AS "MqttTopic",
                c.IsOnline AS "IsOnline",
                c.Mode AS "Mode",

                r.RoomCode AS "RoomCode",
                r.RoomName AS "RoomName",

                ds.StateValue AS "StateValue"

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

// ================= GET CONTROLLER =================

async function getControllerForControl(controllerId) {

    const pool = await getPool();

    const result = await pool.query(`
            SELECT
                c.ControllerId AS "ControllerId",
                c.ControllerCode AS "ControllerCode",
                c.ControllerName AS "ControllerName",
                c.MqttTopic AS "MqttTopic",
                c.IsOnline AS "IsOnline",
                c.Mode AS "Mode",
                r.RoomCode AS "RoomCode",
                r.RoomName AS "RoomName"

            FROM Controllers c

            JOIN Rooms r
                ON c.RoomId = r.RoomId

            WHERE c.ControllerId = $1
    `, [controllerId]);

    return result.rows[0] || null;
}

module.exports = {
    getDeviceForControl,
    getControllerForControl
};
