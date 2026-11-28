
const EventEmitter = require('events');

const mqttEvents = new EventEmitter();

const controllers = {
    livingroom: 'esp32-01',
    bedroom: 'esp32-02',
    kitchen: 'esp32-03',
    security: 'esp32-04',
    garden: 'esp32-05'
};

const latestData = {};

// Khoi tao du lieu 5 phong
for (const [room, deviceId] of Object.entries(controllers)) {

    latestData[room] = {
        deviceId,
        room,
        online: false,
        status: 'unknown',
        lastSeen: null,
        telemetry: null,
        state: null,
        alert: null,
        event: null
    };
}

let receivedMessages = 0;

// ================= HANDLE MESSAGE =================

function handleMessage(topic, payload, packet = {}) {

    const prefix = process.env.MQTT_PREFIX;

    if (!topic.startsWith(prefix + '/')) {
        return;
    }

    const parts = topic
        .slice(prefix.length + 1)
        .split('/');

    if (parts.length !== 2) return;

    const [room, type] = parts;

    if (!Object.hasOwn(controllers, room)) {
        return;
    }

    const allowedTypes = [
        'telemetry',
        'state',
        'status',
        'alert',
        'event'
    ];

    if (!allowedTypes.includes(type)) {
        return;
    }

    const text = payload.toString();

    const now = new Date().toISOString();

    const controller = latestData[room];

    // STATUS: online / offline
    if (type === 'status') {

        if (!['online', 'offline'].includes(text)) {
            return;
        }

        controller.status = text;

        controller.online = text === 'online';

        if (!packet.retain && controller.online) {
            controller.lastSeen = now;
        }

        receivedMessages++;

        console.log(`[STATUS] ${room}: ${text}`);

        mqttEvents.emit('status', {
            room,
            deviceId: controller.deviceId,
            status: text,
            online: controller.online,
            retained: Boolean(packet.retain),
            timestamp: now
        });

        return;
    }

    // Cac topic con lai su dung JSON
    let data;

    try {

        data = JSON.parse(text);

    } catch (error) {

        console.error(`[INVALID JSON] ${topic}`);
        return;
    }

    if (!data || typeof data !== 'object'
        || Array.isArray(data)) {

        return;
    }

    // Kiem tra dung ESP32
    if (data.deviceId !== controllers[room]) {

        console.warn(`[INVALID DEVICE] ${topic}`);
        return;
    }

    if (data.room !== undefined && data.room !== room) {
        return;
    }

    receivedMessages++;

    // Khong coi du lieu retained la du lieu moi
    if (!packet.retain) {

        controller.lastSeen = now;
        controller.online = true;
        controller.status = 'online';
    }

    controller[type] = {
        ...data,
        receivedAt: now,
        retained: Boolean(packet.retain)
    };

    switch (type) {

        case 'telemetry':

            console.log(`[TELEMETRY] ${room}`, data);
            break;

        case 'state':

            console.log(`[STATE] ${room}`, data);
            break;

        case 'alert':

            if (data.active === true) {

                console.warn(`[ALERT] ${room}`, data);

            } else {

                console.log(`[NORMAL] ${room}`);
            }

            break;

        case 'event':

            console.log(`[EVENT] ${room}`, data);
            break;
    }

    mqttEvents.emit(type, {
        room,
        deviceId: controller.deviceId,
        data,
        retained: Boolean(packet.retain),
        timestamp: now
    });
}

// ================= GET CONTROLLERS =================

function getAllControllers() {

    return Object.values(latestData);
}

// ================= GET ROOM =================

function getRoomData(room) {

    if (!Object.hasOwn(latestData, room)) {
        return null;
    }

    return latestData[room];
}

// ================= SUMMARY =================

function getSummary() {

    const rooms = getAllControllers();

    return {
        totalControllers: rooms.length,

        onlineControllers: rooms.filter(
            item => item.online
        ).length,

        offlineControllers: rooms.filter(
            item => item.status === 'offline'
        ).length,

        unknownControllers: rooms.filter(
            item => item.status === 'unknown'
        ).length,

        activeAlerts: rooms.filter(
            item => item.alert?.active === true
        ).length,

        receivedMessages
    };
}

// ================= CONNECTION LOST =================

function markAllUnknown() {

    for (const controller of Object.values(latestData)) {

        controller.online = false;
        controller.status = 'unknown';
    }
}

// ================= TIMEOUT =================

function checkTimeout(timeout = 15000) {

    const now = Date.now();

    for (const controller of Object.values(latestData)) {

        if (!controller.online) continue;

        const lastSeen = controller.lastSeen
            ? new Date(controller.lastSeen).getTime()
            : 0;

        if (!lastSeen || now - lastSeen > timeout) {

            controller.online = false;

            controller.status = 'unknown';

            console.warn(
                `[TIMEOUT] ${controller.room}`
            );

            mqttEvents.emit('status', {

                room: controller.room,

                deviceId: controller.deviceId,

                status: 'unknown',

                online: false,

                retained: false,

                timestamp: new Date().toISOString()
            });
        }
    }
}

module.exports = {
    mqttEvents,
    handleMessage,
    getAllControllers,
    getRoomData,
    getSummary,
    markAllUnknown,
    checkTimeout
};
