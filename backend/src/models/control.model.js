
const {
    sql,
    getPool
} = require('../config/database');

// ================= GET DEVICE =================

async function getDeviceForControl(deviceId) {

    const pool = await getPool();

    const result = await pool.request()
        .input('deviceId', sql.Int, deviceId)
        .query(`
            SELECT
                d.DeviceId,
                d.DeviceName,
                d.DeviceCode,
                d.DeviceType,
                d.IsControllable,

                c.ControllerId,
                c.ControllerCode,
                c.MqttTopic,
                c.IsOnline,
                c.Mode,

                r.RoomCode,
                r.RoomName,

                ds.StateValue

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

// ================= GET CONTROLLER =================

async function getControllerForControl(controllerId) {

    const pool = await getPool();

    const result = await pool.request()
        .input('id', sql.Int, controllerId)
        .query(`
            SELECT
                c.ControllerId,
                c.ControllerCode,
                c.ControllerName,
                c.MqttTopic,
                c.IsOnline,
                c.Mode,
                r.RoomCode,
                r.RoomName

            FROM Controllers c

            JOIN Rooms r
                ON c.RoomId = r.RoomId

            WHERE c.ControllerId = @id
        `);

    return result.recordset[0] || null;
}

module.exports = {
    getDeviceForControl,
    getControllerForControl
};
