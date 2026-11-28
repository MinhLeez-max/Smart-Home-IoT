
let socket = null;
let eventCount = 0;

const logs = [];

function addLog(event, data) {

    const time = new Date().toLocaleTimeString();

    logs.unshift(
        `[${time}] ${event}\n`
        + JSON.stringify(data, null, 2)
    );

    if (logs.length > 100) {

        logs.pop();
    }

    document.getElementById('logs').textContent =
        logs.join('\n\n');
}

function updatePanel(id, data) {

    document.getElementById(id).textContent =
        JSON.stringify(data, null, 2);
}

function setStatus(connected) {

    const element = document.getElementById('status');

    element.textContent = connected
        ? 'Connected'
        : 'Disconnected';

    element.className = connected
        ? 'online'
        : 'offline';
}

function increaseCount() {

    eventCount++;

    document.getElementById('count').textContent =
        eventCount;
}

// ================= CONNECT =================

function connectSocket() {

    const token = document
        .getElementById('token')
        .value
        .trim();

    if (!token) {

        alert('Vui lòng nhập Access Token');

        return;
    }

    if (socket) {

        socket.disconnect();
    }

    socket = io({

        auth: {
            token
        },

        reconnection: true,

        reconnectionAttempts: 10,

        reconnectionDelay: 2000
    });

    socket.on('connect', () => {

        setStatus(true);

        addLog('CONNECTED', {
            socketId: socket.id
        });
    });

    socket.on('connect_error', error => {

        setStatus(false);

        addLog('CONNECT ERROR', {
            message: error.message
        });
    });

    socket.on('disconnect', reason => {

        setStatus(false);

        addLog('DISCONNECTED', {
            reason
        });
    });

    socket.on('socket:ready', data => {

        updatePanel('summary', data.summary);

        updatePanel(
            'controllerStatus',
            data.controllers
        );

        addLog('SOCKET READY', data);
    });

    socket.on('mqtt:telemetry', data => {

        increaseCount();

        updatePanel('telemetry', data);

        addLog('TELEMETRY', data);
    });

    socket.on('mqtt:state', data => {

        increaseCount();

        updatePanel('state', data);

        addLog('STATE', data);
    });

    socket.on('mqtt:status', data => {

        increaseCount();

        updatePanel('controllerStatus', data);

        addLog('STATUS', data);
    });

    socket.on('mqtt:alert', data => {

        increaseCount();

        updatePanel('alert', data);

        addLog('ALERT', data);
    });

    socket.on('mqtt:event', data => {

        increaseCount();

        updatePanel('event', data);

        addLog('SECURITY EVENT', data);
    });

    socket.on('mqtt:connection', data => {

        document.getElementById(
            'mqttStatus'
        ).textContent = data.connected
            ? 'Connected'
            : 'Disconnected';

        addLog('MQTT CONNECTION', data);
    });

    socket.on('server:pong', data => {

        addLog('PONG', data);
    });
}

// ================= DISCONNECT =================

function disconnectSocket() {

    if (socket) {

        socket.disconnect();

        socket = null;
    }

    setStatus(false);
}

// ================= PING =================

function pingServer() {

    if (!socket || !socket.connected) {

        alert('Socket chưa kết nối');

        return;
    }

    socket.emit('server:ping');
}

// ================= CLEAR LOGS =================

function clearLogs() {

    logs.length = 0;

    eventCount = 0;

    document.getElementById('logs').textContent = '';

    document.getElementById('count').textContent = '0';
}

// ================= BUTTONS =================

document.getElementById(
    'connectButton'
).addEventListener('click', connectSocket);

document.getElementById(
    'disconnectButton'
).addEventListener('click', disconnectSocket);

document.getElementById(
    'pingButton'
).addEventListener('click', pingServer);

document.getElementById(
    'clearButton'
).addEventListener('click', clearLogs);