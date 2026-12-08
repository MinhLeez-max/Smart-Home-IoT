const path = require('path');
const express = require('express');
const notificationRoutes = require('./routes/notifications.routes');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const statisticsRoutes = require(
    './routes/statistics.routes'
);

const { getPool } = require('./config/database');

const mqttRoutes = require('./routes/mqtt.routes');

const smartHomeRoutes = require(
    './routes/smarthome.routes'
);

const controlRoutes = require(
    './routes/control.routes'
);

const authRoutes = require(
    './routes/auth.routes'
);

const {
    authenticate,
    authorize
} = require('./middlewares/auth.middleware');

const app = express();

// ================= MIDDLEWARE =================

app.use(helmet());

app.use(cors());

app.use(express.json({
    limit: '100kb'
}));

app.use(express.urlencoded({
    extended: true
}));

app.use(morgan('dev'));

// ================= SOCKET TEST PAGE =================

if (process.env.NODE_ENV === 'development') {

    app.use(
        express.static(
            path.join(__dirname, '../public')
        )
    );
}

// ================= PUBLIC HOME =================

app.get('/', (req, res) => {

    res.json({
        success: true,
        message: 'Smart Home API',
        version: '1.0.0'
    });
});

// ================= HEALTH CHECK =================

app.get('/api/health', async (req, res) => {

    try {

        const pool = await getPool();

        await pool.query(
            'SELECT 1 AS OK'
        );

        res.json({
            success: true,
            server: 'online',
            database: 'connected',
            timestamp: new Date().toISOString()
        });

    } catch (error) {

        res.status(503).json({
            success: false,
            server: 'online',
            database: 'disconnected'
        });
    }
});

// ================= AUTH ROUTES =================

app.use('/api/auth', authRoutes);

// ================= ADMIN TEST DATABASE =================

app.get(
    '/api/test/database',

    authenticate,

    authorize('ADMIN'),

    async (req, res) => {

        try {

            const pool = await getPool();

            const result = await pool.query(`
                SELECT
                    r.RoomId AS "RoomId",
                    r.RoomName AS "RoomName",
                    r.RoomCode AS "RoomCode",
                    c.ControllerCode AS "ControllerCode",
                    c.IsOnline AS "IsOnline",
                    c.Mode AS "Mode"
                FROM Rooms r
                JOIN Controllers c
                    ON r.RoomId = c.RoomId
                ORDER BY r.RoomId
            `);

            res.json({
                success: true,
                total: result.rows.length,
                data: result.rows
            });

        } catch (error) {

            res.status(500).json({
                success: false,
                message: 'Database query failed'
            });
        }
    }
);

// ================= PROTECTED MQTT ROUTES =================

app.use(
    '/api/mqtt',
    authenticate,
    authorize('ADMIN', 'USER'),
    mqttRoutes
);

app.use(
    '/api/notifications',
    authenticate,
    authorize('ADMIN', 'USER'),
    notificationRoutes
);

// ================= PROTECTED SMART HOME =================

app.use(

    '/api',

    authenticate,

    authorize('ADMIN', 'USER'),

    statisticsRoutes,

    smartHomeRoutes,

    controlRoutes
);

// ================= 404 =================

app.use((req, res) => {

    res.status(404).json({
        success: false,
        message: 'Route not found'
    });
});

// ================= ERROR HANDLER =================

app.use((error, req, res, next) => {

    console.error(
        '[SERVER ERROR]',
        error.message
    );

    res.status(error.status || 500).json({
        success: false,
        message: 'Request failed'
    });
});

module.exports = app;