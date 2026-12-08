
require('dotenv').config();

const {
    initSocket,
    closeSocket
} = require('./src/socket/socketServer');

const http = require('http');

const app = require('./src/app');

const {
    connectDB,
    closeDB
} = require('./src/config/database');

const {
    connectMQTT,
    disconnectMQTT
} = require('./src/mqtt/mqttClient');

const {
    startPersistence,
    stopPersistence
} = require('./src/services/persistence.service');

const PORT = Number(process.env.PORT || 3000);

const server = http.createServer(app);

// ================= START SERVER =================

async function startServer() {

    try {

        // 1. Ket noi PostgreSQL
        await connectDB();

        initSocket(server);

        // 2. Khoi dong luu tru du lieu
        await startPersistence();

        // 3. Ket noi MQTT Broker
        connectMQTT();

        // 4. Khoi dong HTTP Server
        server.listen(PORT, '0.0.0.0', () => {

            console.log('================================');

            console.log('SMART HOME BACKEND');

            console.log('================================');

            console.log(
                `Server: http://localhost:${PORT}`
            );

            console.log('Database: PostgreSQL');

            console.log('MQTT: HiveMQ');

            console.log('Persistence: Enabled');

            console.log('================================');
        });

    } catch (error) {

        console.error(
            'Cannot start server:',
            error.message
        );

        process.exit(1);
    }
}

// ================= SHUTDOWN =================

let shuttingDown = false;

async function shutdown() {

    if (shuttingDown) return;

    shuttingDown = true;

    console.log('Shutting down server...');

    try {

        await closeSocket();

        if (server.listening) {

            await new Promise((resolve, reject) => {

                server.close(error => {

                    if (error) return reject(error);

                    resolve();
                });
            });
        }

        await disconnectMQTT();

        await stopPersistence();

        await closeDB();

        process.exit(0);

    } catch (error) {

        console.error(
            'Shutdown error:',
            error.message
        );

        process.exit(1);
    }
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

startServer();
