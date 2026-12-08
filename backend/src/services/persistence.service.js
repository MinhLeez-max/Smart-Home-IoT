const { getAlertSensorCode, sendDeviceState, sendSensorAlert } = require('./notifications.service');

const iotModel = require('../models/iot.model');

const {
    mqttEvents,
    getAllControllers
} = require('./mqtt.service');

const controllerCache = new Map();

const lastSensorSave = new Map();
const doorMotion = new Map();
const temperatureEpisodes = new Map();

const listeners = new Map();

const queues = new Map();

let statusTimer = null;
let started = false;
let syncing = false;

const SAVE_INTERVAL = Math.max(
    1000,
    Number(process.env.SENSOR_SAVE_INTERVAL) || 30000
);

const configuredTemperatureLimit = Number(process.env.HIGH_TEMPERATURE_C?.trim() || '35');
const HIGH_TEMPERATURE_C = Number.isFinite(configuredTemperatureLimit) ? configuredTemperatureLimit : 35;
const TEMPERATURE_RECOVERY_C = HIGH_TEMPERATURE_C - 2;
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

// Telemetry and the intrusion alert can describe the same motion episode.
function handleDoorMotion(event, controllerId, firmwareAlert) {
    const value = firmwareAlert ? undefined : event.data.motion;
    if (!firmwareAlert && value !== true && value !== false && value !== 1 && value !== 0) return;

    const state = doorMotion.get(event.deviceId) ?? { telemetryActive: false, notified: false };
    const active = firmwareAlert ? firmwareAlert.active : value === true || value === 1;
    if (!firmwareAlert) state.telemetryActive = active;

    if (!active) {
        if (!state.telemetryActive) state.notified = false;
    } else if (!state.notified) {
        state.notified = true;
        sendPush(controllerId, event.room, firmwareAlert ?? {
            type: 'MOTION_DETECTED',
            sensorCode: 'motion',
            message: 'Phát hiện chuyển động ở cửa.',
        });
    }
    doorMotion.set(event.deviceId, state);
}

function handleTemperatureTelemetry(info, event) {
    for (const sensor of info.sensors) {
        if (sensor.SensorType !== 'TEMPERATURE') continue;

        const value = event.data[sensor.SensorCode];
        if (!Number.isFinite(value)) continue;

        const episode = temperatureEpisodes.get(sensor.SensorId) ?? { telemetryHot: false, notified: false };
        if (value <= TEMPERATURE_RECOVERY_C) {
            if (episode.notified || episode.telemetryHot) temperatureEpisodes.delete(sensor.SensorId);
        } else if (value >= HIGH_TEMPERATURE_C) {
            if (!episode.notified) {
                sendPush(info.ControllerId, event.room, {
                    type: 'HIGH_TEMPERATURE',
                    sensorCode: sensor.SensorCode,
                    message: 'Nhiệt độ ' + value.toFixed(1) + ' °C, ngưỡng cảnh báo ' + HIGH_TEMPERATURE_C + ' °C.',
                });
            }
            temperatureEpisodes.set(sensor.SensorId, { telemetryHot: true, notified: true });
        }
    }
}

function handleTemperatureFirmwareAlert(info, event, created) {
    const sensorCode = getAlertSensorCode(event.data);
    const sensor = info.sensors.find(item => item.SensorCode === sensorCode && item.SensorType === 'TEMPERATURE');
    if (!sensor) return false;

    const episode = temperatureEpisodes.get(sensor.SensorId);
    if (!event.data.active) {
        if (!episode?.telemetryHot) temperatureEpisodes.delete(sensor.SensorId);
    } else if (created && !episode?.notified) {
        temperatureEpisodes.set(sensor.SensorId, { telemetryHot: false, notified: true });
        sendPush(info.ControllerId, event.room, event.data);
    }
    return true;
}
function sendPush(controllerId, room, alert) {
    void sendSensorAlert(controllerId, room, alert).catch(error => {
        console.error('[PUSH]', error.message);
    });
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
    if (event.room === 'security') handleDoorMotion(event, controllerId);
    handleTemperatureTelemetry(info, event);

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

    await persistDeviceStates(info, event);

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
    const info = await getControllerInfo(event.deviceId);
    if (info) await persistDeviceStates(info, event);
}

async function persistDeviceStates(info, event) {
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

        const { changed, transition } =
            await iotModel.updateDeviceState(
                device.DeviceId,
                value,
                'ESP32',
                event.retained
            );

        if (transition) {
            void sendDeviceState(device.DeviceId, event.room, value).catch(error => {
                console.error('[PUSH]', error.message);
            });
        }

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

    if (!event.online) doorMotion.delete(event.deviceId);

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

    const created = await iotModel.saveAlert(info.ControllerId, data);
    if (!event.retained) {
        if (event.room === 'security' && getAlertSensorCode(data) === 'motion') {
            handleDoorMotion(event, info.ControllerId, data);
        } else {
            const handledTemperature = data.type === 'HIGH_TEMPERATURE' &&
                handleTemperatureFirmwareAlert(info, event, created);
            if (created && !handledTemperature) sendPush(info.ControllerId, event.room, data);
        }
    }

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
        'PostgreSQL persistence service started!'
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
    doorMotion.clear();
    temperatureEpisodes.clear();

    started = false;
}

module.exports = {
    startPersistence,
    stopPersistence
};
