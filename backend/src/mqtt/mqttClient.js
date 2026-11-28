const {
    emitMQTTConnection
} = require('../socket/socketServer');

const mqtt = require('mqtt');
const crypto = require('crypto');

const {
    handleMessage,
    markAllUnknown,
    checkTimeout
} = require('../services/mqtt.service');

let client = null;

let connected = false;

let subscribed = false;

let timeoutTimer = null;

// ================= CONNECT MQTT =================

function connectMQTT() {

    if (client) return client;

    const mqttUrl = process.env.MQTT_URL;
    const prefix = process.env.MQTT_PREFIX;

    if (!mqttUrl || !prefix) {

        throw new Error(
            'Missing MQTT_URL or MQTT_PREFIX'
        );
    }

    const clientId = 'smarthome-backend-' +
        crypto.randomBytes(6).toString('hex');

    client = mqtt.connect(mqttUrl, {

        clientId,

        clean: true,

        keepalive: 30,

        reconnectPeriod: 5000,

        connectTimeout: 10000,

        resubscribe: false
    });

    // ================= CONNECTED =================

    client.on('connect', () => {

        connected = true;
        subscribed = false;

        console.log('================================');

        console.log('MQTT connected successfully!');

        console.log(`Broker: ${mqttUrl}`);

        console.log(`Client ID: ${clientId}`);
        emitMQTTConnection(true);

        const topics = [
            `${prefix}/+/telemetry`,
            `${prefix}/+/state`,
            `${prefix}/+/status`,
            `${prefix}/+/alert`,
            `${prefix}/+/event`
        ];

        client.subscribe(topics, { qos: 0 },
            (error, granted) => {

                if (error) {

                    console.error(
                        'MQTT subscribe failed:',
                        error.message
                    );

                    return;
                }

                subscribed = granted.length === topics.length
                    && granted.every(item => item.qos !== 128);

                for (const item of granted) {

                    console.log(
                        `Subscription: ${item.topic} | QoS: ${item.qos}`
                    );
                }

                console.log('================================');
            }
        );
    });

    // ================= MESSAGE =================

    client.on('message', (topic, payload, packet) => {

        try {

            handleMessage(topic, payload, packet);

        } catch (error) {

            console.error(
                'MQTT message error:',
                error.message
            );
        }
    });

    // ================= RECONNECT =================

    client.on('reconnect', () => {

        console.log('Reconnecting MQTT...');
    });

    // ================= OFFLINE =================

    client.on('offline', () => {

        connected = false;
        subscribed = false;

        markAllUnknown();

        console.warn('MQTT offline');
        emitMQTTConnection(false);
    });

    // ================= CLOSE =================

    client.on('close', () => {

        connected = false;
        subscribed = false;

        markAllUnknown();

        console.warn('MQTT connection closed');
        emitMQTTConnection(false);
    });

    // ================= ERROR =================

    client.on('error', (error) => {

        console.error('MQTT error:', error.message);
    });

    timeoutTimer = setInterval(() => {

        checkTimeout(15000);

    }, 5000);

    return client;
}

// ================= GET CLIENT =================

function getMQTTClient() {

    return client;
}

// ================= GET STATUS =================

function getMQTTStatus() {

    return {
        connected,
        subscribed,
        broker: process.env.MQTT_URL,
        prefix: process.env.MQTT_PREFIX
    };
}


// ================= DISCONNECT =================

async function disconnectMQTT() {

    if (timeoutTimer) {

        clearInterval(timeoutTimer);
        timeoutTimer = null;
    }

    if (client) {

        await new Promise(resolve => {

            client.end(true, {}, resolve);
        });

        client = null;
    }

    connected = false;
    subscribed = false;

    markAllUnknown();
}

module.exports = {
    connectMQTT,
    getMQTTClient,
    getMQTTStatus,
    disconnectMQTT
};
