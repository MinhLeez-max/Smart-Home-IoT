
const model = require('../models/control.model');

const {
    getMQTTClient,
    getMQTTStatus
} = require('../mqtt/mqttClient');

const {
    getRoomData
} = require('./mqtt.service');

// ================= ALLOWED DEVICES =================

const allowedDevices = {

    livingroom: ['light', 'fan'],

    bedroom: ['light', 'curtain'],

    kitchen: ['light', 'fan'],

    security: ['lock', 'armed'],

    garden: ['pump', 'light']
};

// ================= ERROR HELPER =================

function createError(message, status = 400) {

    const error = new Error(message);

    error.status = status;

    return error;
}

// ================= CHECK CONNECTION =================

function checkConnection(roomCode) {

    const mqttStatus = getMQTTStatus();

    if (!mqttStatus.connected
        || !mqttStatus.subscribed) {

        throw createError(
            'MQTT broker is disconnected',
            503
        );
    }

    const room = getRoomData(roomCode);

    if (!room || !room.online || !room.lastSeen) {

        throw createError(
            'ESP32 is offline or unavailable',
            503
        );
    }

    const lastSeen = new Date(
        room.lastSeen
    ).getTime();

    if (Date.now() - lastSeen > 15000) {

        throw createError(
            'ESP32 connection is stale',
            503
        );
    }

    return room;
}

// ================= PUBLISH COMMAND =================

async function publishCommand(topic, payload) {

    const client = getMQTTClient();

    if (!client || !client.connected) {

        throw createError(
            'MQTT client is disconnected',
            503
        );
    }

    return new Promise((resolve, reject) => {

        client.publish(
            topic,

            JSON.stringify(payload),

            {
                qos: 0,
                retain: false
            },

            error => {

                if (error) {

                    return reject(
                        createError(
                            'Failed to publish command',
                            503
                        )
                    );
                }

                resolve();
            }
        );
    });
}

// ================= CONTROL DEVICE =================

async function controlDevice(deviceId, value) {

    if (typeof value !== 'boolean') {

        throw createError(
            'Value must be true or false'
        );
    }

    const device =
        await model.getDeviceForControl(deviceId);

    if (!device) {

        throw createError(
            'Device not found',
            404
        );
    }

    if (!device.IsControllable) {

        throw createError(
            'Device cannot be controlled',
            403
        );
    }

    const allowed =
        allowedDevices[device.RoomCode] || [];

    if (!allowed.includes(device.DeviceCode)) {

        throw createError(
            'Unsupported device',
            400
        );
    }

    const room = checkConnection(
        device.RoomCode
    );

    // Khong tat quat bep khi co canh bao

    if (
        device.RoomCode === 'kitchen'
        && device.DeviceCode === 'fan'
        && value === false
    ) {

        const alarm =
            room.state?.alarm
            ?? room.telemetry?.alarm;

        if (alarm !== false
            || room.alert?.active === true) {

            throw createError(
                'Cannot turn off fan during an alert or unknown safety state',
                409
            );
        }
    }

    const topic =
        `${device.MqttTopic}/command`;

    const payload = {

        device: device.DeviceCode,

        value
    };

    await publishCommand(topic, payload);

    console.log(
        `[COMMAND] ${device.RoomCode}`,
        payload
    );

    return {

        DeviceId: device.DeviceId,

        DeviceName: device.DeviceName,

        DeviceCode: device.DeviceCode,

        RoomCode: device.RoomCode,

        PreviousState: device.StateValue,

        RequestedState: value,

        Status: 'SENT',

        Confirmed: false,

        Timestamp: new Date().toISOString()
    };
}

// ================= CHANGE MODE =================

async function changeMode(controllerId, mode) {

    if (!['AUTO', 'MANUAL'].includes(mode)) {

        throw createError(
            'Mode must be AUTO or MANUAL'
        );
    }

    const controller =
        await model.getControllerForControl(
            controllerId
        );

    if (!controller) {

        throw createError(
            'Controller not found',
            404
        );
    }

    // ESP32 an ninh khong co AUTO/MANUAL

    if (controller.RoomCode === 'security') {

        throw createError(
            'Security controller does not support AUTO/MANUAL',
            400
        );
    }

    checkConnection(controller.RoomCode);

    const topic =
        `${controller.MqttTopic}/command`;

    const payload = {

        device: 'mode',

        value: mode
    };

    await publishCommand(topic, payload);

    console.log(
        `[MODE] ${controller.RoomCode}: ${mode}`
    );

    return {

        ControllerId: controller.ControllerId,

        ControllerCode:
            controller.ControllerCode,

        PreviousMode: controller.Mode,

        RequestedMode: mode,

        Status: 'SENT',

        Confirmed: false,

        Timestamp: new Date().toISOString()
    };
}

module.exports = {
    controlDevice,
    changeMode
};
