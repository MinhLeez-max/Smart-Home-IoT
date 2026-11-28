
const iotModel = require('../models/iot.model');

const {
    mqttEvents,
    getAllControllers
} = require('./mqtt.service');

const controllerCache = new Map();

const lastSensorSave = new Map();

const listeners = new Map();

const queues = new Map();

let statusTimer = null;
let started = false;
let syncing = false;

const SAVE_INTERVAL = Math.max(
    1000,
    Number(process.env.SENSOR_SAVE_INTERVAL) || 30000
);

// ================= CONTROLLER CACHE =================

async function getControllerInfo(deviceId) {

    if (controllerCache.has(deviceId)) {
        return controllerCache.get(deviceId);
    }

    const controller =
        await iotModel.getController(deviceId);

    if (!controller) {

        console.warn(
            `[DB] Controller not found: ${deviceId}`
        );

        return null;
    }

    const sensors = await iotModel.getSensors(
        controller.ControllerId
    );

    const devices = await iotModel.getDevices(
        controller.ControllerId
    );

    const info = {
        ...controller,
        sensors,
        devices
    };

    controllerCache.set(deviceId, info);

    return info;
}

// ================= QUEUE =================

// Xu ly lan luot theo tung ESP32

function enqueue(deviceId, task) {

    const previous =
        queues.get(deviceId) || Promise.resolve();

    const next = previous
        .then(task)
        .catch(error => {

            console.error(
                `[DB ERROR] ${deviceId}:`,
                error.message
            );
        });

    queues.set(deviceId, next);

    return next;
}

// ================= TELEMETRY =================

async function handleTelemetry(event) {

    if (event.retained) return;

    const info = await getControllerInfo(
        event.deviceId
    );

    if (!info) return;

    const data = event.data;

    const controllerId = info.ControllerId;

    const mode = ['AUTO', 'MANUAL']
        .includes(data.mode)
        ? data.mode
        : null;

    const timestamp = new Date(event.timestamp);

    // Cap nhat trang thai ESP32

    await iotModel.updateController(
        controllerId,
        true,
        mode,
        timestamp
    );

    // Chi luu lich su moi 30 giay

    const now = timestamp.getTime();

    const last = lastSensorSave.get(
        event.deviceId
    ) || 0;

    if (now - last < SAVE_INTERVAL) {
        return;
    }

    let savedCount = 0;

    for (const sensor of info.sensors) {

        let value = data[sensor.SensorCode];

        if (typeof value === 'boolean') {

            value = value ? 1 : 0;
        }

        if (typeof value !== 'number'
            || !Number.isFinite(value)) {

            continue;
        }

        await iotModel.saveSensorReading(
            sensor.SensorId,
            value,
            timestamp
        );

        savedCount++;
    }

    if (savedCount > 0) {

        lastSensorSave.set(event.deviceId, now);

        console.log(
            `[DB SENSOR] ${event.room}: ` +
            `${savedCount} readings saved`
        );
    }
}

// ================= STATE =================

async function handleState(event) {

    const info = await getControllerInfo(
        event.deviceId
    );

    if (!info) return;

    const data = event.data;

    for (const device of info.devices) {

        let key = device.DeviceCode;

        // Firmware gui locked
        // Database su dung lock

        if (key === 'lock') {
            key = 'locked';
        }

        const value = data[key];

        if (typeof value !== 'boolean') {
            continue;
        }

        const changed =
            await iotModel.updateDeviceState(
                device.DeviceId,
                value,
                'ESP32',
                event.retained
            );

        if (changed) {

            console.log(
                `[DB STATE] ${event.room}/${key}:`,
                value
            );
        }
    }
}

// ================= STATUS =================

async function handleStatus(event) {

    // Retained online co the la du lieu cu
    // Cho telemetry moi xac nhan ket noi

    if (event.retained && event.online) {
        return;
    }

    const info = await getControllerInfo(
        event.deviceId
    );

    if (!info) return;

    await iotModel.updateController(
        info.ControllerId,
        event.online,
        null,
        event.online
            ? new Date(event.timestamp)
            : null
    );

    console.log(
        `[DB STATUS] ${event.room}:`,
        event.status
    );
}

// ================= ALERT =================

async function handleAlert(event) {

    const info = await getControllerInfo(
        event.deviceId
    );

    if (!info) return;

    const data = event.data;

    if (typeof data.active !== 'boolean'
        || typeof data.type !== 'string'
        || typeof data.message !== 'string') {

        return;
    }

    if (data.type.length > 50
        || data.message.length > 500) {

        return;
    }

    await iotModel.saveAlert(
        info.ControllerId,
        data
    );

    console.log(
        `[DB ALERT] ${event.room}:`,
        data.type,
        data.active
    );
}

// ================= ACCESS EVENT =================

async function handleEvent(event) {

    // Khong luu lai event retained

    if (event.retained) return;

    if (event.room !== 'security') return;

    const info = await getControllerInfo(
        event.deviceId
    );

    if (!info) return;

    const data = event.data;

    const allowedEvents = [
        'DOOR_LOCKED',
        'DOOR_UNLOCKED',
        'ACCESS_DENIED',
        'ARMED',
        'DISARMED'
    ];

    if (!allowedEvents.includes(data.type)) {
        return;
    }

    if (typeof data.locked !== 'boolean'
        || typeof data.source !== 'string'
        || data.source.length > 30
        || !Number.isInteger(data.failedAttempts)
        || data.failedAttempts < 0
        || data.failedAttempts > 2147483647) {

        return;
    }

    await iotModel.saveAccessLog(
        info.ControllerId,
        data
    );

    console.log(
        `[DB ACCESS] ${event.room}:`,
        data.type
    );
}

// ================= SYNC OFFLINE =================

async function syncControllerStatus() {

    if (syncing) return;

    syncing = true;

    try {

        const controllers = getAllControllers();

        await Promise.all(
            controllers.map(controller =>

                enqueue(
                    controller.deviceId,
                    async () => {

                        // Kiem tra lai trang thai
                        // khi den luot xu ly

                        if (controller.online) {
                            return;
                        }

                        const info =
                            await getControllerInfo(
                                controller.deviceId
                            );

                        if (!info) return;

                        await iotModel.updateController(
                            info.ControllerId,
                            false
                        );
                    }
                )
            )
        );

    } finally {

        syncing = false;
    }
}

// ================= START SERVICE =================

async function startPersistence() {

    if (started) return;

    await iotModel.markAllOffline();

    const handlers = {
        telemetry: handleTelemetry,
        state: handleState,
        status: handleStatus,
        alert: handleAlert,
        event: handleEvent
    };

    for (const [type, handler]
        of Object.entries(handlers)) {

        const listener = event => {

            enqueue(
                event.deviceId,
                () => handler(event)
            );
        };

        listeners.set(type, listener);

        mqttEvents.on(type, listener);
    }

    statusTimer = setInterval(() => {

        syncControllerStatus().catch(error => {

            console.error(
                '[DB SYNC ERROR]',
                error.message
            );
        });

    }, 5000);

    started = true;

    console.log(
        'SQL Server persistence service started!'
    );

    console.log(
        `Sensor save interval: ${SAVE_INTERVAL} ms`
    );
}

// ================= STOP SERVICE =================

async function stopPersistence() {

    if (statusTimer) {

        clearInterval(statusTimer);
        statusTimer = null;
    }

    for (const [type, listener] of listeners) {

        mqttEvents.removeListener(type, listener);
    }

    listeners.clear();

    await Promise.all(queues.values());

    await iotModel.markAllOffline();

    queues.clear();
    controllerCache.clear();
    lastSensorSave.clear();

    started = false;
}

module.exports = {
    startPersistence,
    stopPersistence
};
