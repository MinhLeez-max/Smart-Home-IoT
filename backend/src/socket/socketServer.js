
const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const { getAlertSensorCode } = require('../services/notifications.service');
const { localizeAlert } = require('../utils/alert-content');

const authModel = require('../models/auth.model');

const {
    mqttEvents,
    getAllControllers,
    getSummary
} = require('../services/mqtt.service');

let io = null;

const listeners = [];

const events = [
    'telemetry',
    'state',
    'status',
    'alert',
    'event'
];

function localizeSocketAlert(message) {
    const content = localizeAlert({
        type: message.data.type,
        message: message.data.message,
        roomCode: message.room
    });

    return {
        ...message,
        sensorCode: getAlertSensorCode(message.data),
        data: { ...message.data, title: content.title, message: content.message }
    };
}

// ================= INIT SOCKET =================

function initSocket(server) {

    if (io) return io;

    io = new Server(server, {

        cors: {
            origin: '*',
            methods: ['GET', 'POST']
        },

        pingInterval: 25000,

        pingTimeout: 20000,

        maxHttpBufferSize: 100000
    });

    // ================= JWT AUTH =================

    io.use(async (socket, next) => {

        try {

            const token = socket.handshake.auth?.token;

            if (!token || typeof token !== 'string') {

                return next(
                    new Error('Access token is required')
                );
            }

            const decoded = jwt.verify(
                token,
                process.env.JWT_SECRET,
                {
                    algorithms: ['HS256'],
                    issuer: 'smarthome-backend',
                    audience: 'smarthome-mobile'
                }
            );

            if (
                !Number.isInteger(decoded.userId)
                || decoded.userId <= 0
                || decoded.userId > 2147483647
            ) {

                return next(
                    new Error('Invalid token payload')
                );
            }

            const user = await authModel.findById(
                decoded.userId
            );

            if (!user || !user.IsActive) {

                return next(
                    new Error('Account is unavailable')
                );
            }

            if (!['ADMIN', 'USER'].includes(user.RoleName)) {

                return next(
                    new Error('Permission denied')
                );
            }

            socket.user = user;
            socket.tokenExpiresAt = decoded.exp * 1000;

            next();

        } catch (error) {

            console.error(
                '[SOCKET AUTH]',
                error.message
            );

            next(
                new Error('Invalid or expired access token')
            );
        }
    });

    // ================= CONNECTION =================

    io.on('connection', (socket) => {

        console.log(
            `[SOCKET] Connected: ${socket.id}`
        );

        console.log(
            `[SOCKET] User: ${socket.user.UserId}`
        );

        // Gui du lieu ban dau

        socket.emit('socket:ready', {

            success: true,

            socketId: socket.id,

            user: {
    UserId: socket.user.UserId,
    FullName: socket.user.FullName,
    Email: socket.user.Email,
    RoleName: socket.user.RoleName
},

            mqttConnected: require('../mqtt/mqttClient').getMQTTStatus().connected,
            controllers: getAllControllers(),

            summary: getSummary(),

            timestamp: new Date().toISOString()
        });

        // Kiem tra token het han va tai khoan

        let checking = false;

        const authTimer = setInterval(async () => {

            if (checking) return;

            checking = true;

            try {

                if (Date.now() >= socket.tokenExpiresAt) {

                    socket.disconnect(true);
                    return;
                }

                const user = await authModel.findById(
                    socket.user.UserId
                );

                if (
                    !user
                    || !user.IsActive
                    || !['ADMIN', 'USER'].includes(user.RoleName)
                ) {

                    socket.disconnect(true);
                }

            } catch (error) {

                socket.disconnect(true);

            } finally {

                checking = false;
            }

        }, 30000);

        // Kiem tra ket noi

        socket.on('server:ping', () => {

            socket.emit('server:pong', {

                success: true,

                timestamp: new Date().toISOString()
            });
        });

        // Ngat ket noi

        socket.on('disconnect', (reason) => {

            clearInterval(authTimer);

            console.log(
                `[SOCKET] Disconnected: ${socket.id}`
            );

            console.log(
                `[SOCKET] Reason: ${reason}`
            );
        });
    });

    // ================= MQTT TO SOCKET =================

    for (const event of events) {

        const handler = message => {

            if (!io) return;

            io.emit(`mqtt:${event}`, {

                type: event,

                data: event === 'alert'
                    ? localizeSocketAlert(message)
                    : message,

                timestamp: new Date().toISOString()
            });
        };

        mqttEvents.on(event, handler);

        listeners.push({
            event,
            handler
        });
    }

    console.log('Socket.IO service started!');

    return io;
}

// ================= MQTT CONNECTION =================

function emitMQTTConnection(connected) {

    if (!io) return;

    io.emit('mqtt:connection', {

        connected,

        timestamp: new Date().toISOString()
    });
}

// ================= GET SOCKET =================

function getIO() {

    return io;
}

// ================= CLOSE SOCKET =================

async function closeSocket() {

    for (const item of listeners) {

        mqttEvents.removeListener(
            item.event,
            item.handler
        );
    }

    listeners.length = 0;

    if (!io) return;

    const currentIO = io;

    io = null;

    await new Promise(resolve => {

        currentIO.close(resolve);
    });

    console.log('Socket.IO service stopped!');
}

module.exports = {

    initSocket,

    getIO,

    emitMQTTConnection,

    closeSocket
};
