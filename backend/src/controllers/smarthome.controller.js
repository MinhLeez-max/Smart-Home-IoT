
const model = require('../models/smarthome.model');

// ================= HELPERS =================

function parseId(value) {

    if (!/^\d+$/.test(String(value))) {
        return null;
    }

    const id = Number(value);

    if (!Number.isInteger(id)
        || id <= 0
        || id > 2147483647) {

        return null;
    }

    return id;
}

function success(res, data) {

    return res.json({
        success: true,
        data
    });
}

function successList(res, data) {

    return res.json({
        success: true,
        total: data.length,
        data
    });
}

function notFound(res, message) {

    return res.status(404).json({
        success: false,
        message
    });
}

function invalidId(res) {

    return res.status(400).json({
        success: false,
        message: 'Invalid ID'
    });
}

function serverError(res, error) {

    console.error('[API ERROR]', error.message);

    return res.status(500).json({
        success: false,
        message: 'Internal server error'
    });
}

// ================= ROOMS =================

async function getRooms(req, res) {

    try {

        const data = await model.getRooms();

        return successList(res, data);

    } catch (error) {

        return serverError(res, error);
    }
}

async function getRoomDetail(req, res) {

    try {

        const roomId = parseId(req.params.id);

        if (!roomId) return invalidId(res);

        const room = await model.getRoomById(roomId);

        if (!room) {
            return notFound(res, 'Room not found');
        }

        const [controllers, devices, sensors] =
            await Promise.all([

                model.getControllers(roomId),

                model.getDevices(roomId),

                model.getSensors(roomId)
            ]);

        return success(res, {
            ...room,
            controllers,
            devices,
            sensors
        });

    } catch (error) {

        return serverError(res, error);
    }
}

async function getRoomDevices(req, res) {

    try {

        const roomId = parseId(req.params.id);

        if (!roomId) return invalidId(res);

        const room = await model.getRoomById(roomId);

        if (!room) {
            return notFound(res, 'Room not found');
        }

        const data = await model.getDevices(roomId);

        return successList(res, data);

    } catch (error) {

        return serverError(res, error);
    }
}

async function getRoomSensors(req, res) {

    try {

        const roomId = parseId(req.params.id);

        if (!roomId) return invalidId(res);

        const room = await model.getRoomById(roomId);

        if (!room) {
            return notFound(res, 'Room not found');
        }

        const data = await model.getSensors(roomId);

        return successList(res, data);

    } catch (error) {

        return serverError(res, error);
    }
}

// ================= DEVICES =================

async function getDevices(req, res) {

    try {

        const data = await model.getDevices();

        return successList(res, data);

    } catch (error) {

        return serverError(res, error);
    }
}

async function getDeviceDetail(req, res) {

    try {

        const deviceId = parseId(req.params.id);

        if (!deviceId) return invalidId(res);

        const data = await model.getDeviceById(deviceId);

        if (!data) {
            return notFound(res, 'Device not found');
        }

        return success(res, data);

    } catch (error) {

        return serverError(res, error);
    }
}

// ================= SENSORS =================

async function getLatestSensor(req, res) {

    try {

        const sensorId = parseId(req.params.id);

        if (!sensorId) return invalidId(res);

        const data = await model.getLatestSensor(sensorId);

        if (!data) {
            return notFound(res, 'Sensor not found');
        }

        return success(res, data);

    } catch (error) {

        return serverError(res, error);
    }
}

// ================= CONTROLLERS =================

async function getControllers(req, res) {

    try {

        const data = await model.getControllers();

        return successList(res, data);

    } catch (error) {

        return serverError(res, error);
    }
}

// ================= DASHBOARD =================

async function getDashboard(req, res) {

    try {

        const [summary, rooms] = await Promise.all([

            model.getDashboard(),

            model.getRooms()
        ]);

        return success(res, {
            summary,
            rooms
        });

    } catch (error) {

        return serverError(res, error);
    }
}

module.exports = {
    getRooms,
    getRoomDetail,
    getRoomDevices,
    getRoomSensors,
    getDevices,
    getDeviceDetail,
    getLatestSensor,
    getControllers,
    getDashboard
};
