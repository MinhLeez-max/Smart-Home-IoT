
const model = require('../models/statistics.model');
const { localizeAlert } = require('../utils/alert-content');

const {

    createError,

    parseId,

    getPagination,

    getTimeRange,

    parseBoolean

} = require('../utils/query.utils');

// ================= ERROR HANDLER =================

function handleError(res, error) {

    console.error(
        '[STATISTICS ERROR]',
        error.message
    );

    const status = error.status || 500;

    return res.status(status).json({

        success: false,

        message: status === 500
            ? 'Internal server error'
            : error.message
    });
}

// ================= PAGINATED RESPONSE =================

function paginatedResponse(res, result, pagination) {

    return res.json({

        success: true,

        pagination: {

            page: pagination.page,

            limit: pagination.limit,

            total: result.total,

            totalPages: Math.ceil(
                result.total / pagination.limit
            )
        },

        data: result.data
    });
}

// ================= OVERVIEW =================

async function getOverview(req, res) {

    try {

        const data = await model.getOverview();

        return res.json({
            success: true,
            data
        });

    } catch (error) {

        return handleError(res, error);
    }
}

// ================= SENSOR HISTORY =================

async function getSensorHistory(req, res) {

    try {

        const sensorId = parseId(req.params.id);

        const pagination = getPagination(req.query);

        const time = getTimeRange(req.query.range);

        const sensor = await model.getSensor(sensorId);

        if (!sensor) {

            throw createError(
                'Sensor not found',
                404
            );
        }

        const result = await model.getSensorHistory(

            sensorId,

            time,

            pagination
        );

        return res.json({

            success: true,

            sensor,

            range: time.range,

            from: time.from,

            to: time.to,

            pagination: {

                page: pagination.page,

                limit: pagination.limit,

                total: result.total,

                totalPages: Math.ceil(
                    result.total / pagination.limit
                )
            },

            data: result.data
        });

    } catch (error) {

        return handleError(res, error);
    }
}

// ================= SENSOR STATISTICS =================

async function getSensorStatistics(req, res) {

    try {

        const sensorId = parseId(req.params.id);

        const time = getTimeRange(req.query.range);

        const sensor = await model.getSensor(sensorId);

        if (!sensor) {

            throw createError(
                'Sensor not found',
                404
            );
        }

        const result =
            await model.getSensorStatistics(
                sensorId,
                time
            );

        return res.json({

            success: true,

            sensor,

            range: time.range,

            from: time.from,

            to: time.to,

            bucketMinutes: time.bucketMinutes,

            summary: result.summary,

            chart: result.chart
        });

    } catch (error) {

        return handleError(res, error);
    }
}

// ================= DEVICE HISTORY =================

async function getDeviceHistory(req, res) {

    try {

        const pagination = getPagination(req.query);

        const time = getTimeRange(req.query.range);

        const filters = {

            deviceId: req.query.deviceId !== undefined
                ? parseId(req.query.deviceId)
                : null,

            roomId: req.query.roomId !== undefined
                ? parseId(req.query.roomId)
                : null,

            from: time.from,

            to: time.to
        };

        const result = await model.getDeviceHistory(

            filters,

            pagination
        );

        return paginatedResponse(
            res,
            result,
            pagination
        );

    } catch (error) {

        return handleError(res, error);
    }
}

// ================= ACCESS HISTORY =================

async function getAccessHistory(req, res) {

    try {

        const pagination = getPagination(req.query);

        const time = getTimeRange(req.query.range);

        const allowedEvents = [

            'DOOR_LOCKED',

            'DOOR_UNLOCKED',

            'ACCESS_DENIED',

            'ARMED',

            'DISARMED'
        ];

        const eventType = req.query.eventType ?? null;

        if (
            eventType !== null
            && !allowedEvents.includes(eventType)
        ) {

            throw createError('Invalid event type');
        }

        const result = await model.getAccessHistory({

            eventType,

            from: time.from,

            to: time.to

        }, pagination);

        return paginatedResponse(
            res,
            result,
            pagination
        );

    } catch (error) {

        return handleError(res, error);
    }
}

// ================= GET ALERTS =================

async function getAlerts(req, res) {

    try {

        const pagination = getPagination(req.query);

        const severity = req.query.severity ?? null;

        if (
            severity !== null
            && !['INFO', 'WARNING', 'DANGER']
                .includes(severity)
        ) {

            throw createError('Invalid severity');
        }

        const filters = {

            roomId: req.query.roomId !== undefined
                ? parseId(req.query.roomId)
                : null,

            isActive: parseBoolean(req.query.isActive),

            isRead: parseBoolean(req.query.isRead),

            severity
        };

        const result = await model.getAlerts(

            filters,

            pagination
        );

        const data = result.data.map(alert => {
            const content = localizeAlert({
                type: alert.AlertType, message: alert.Message,
                roomCode: alert.RoomCode, roomName: alert.RoomName
            });
            return { ...alert, AlertTitle: content.title, Message: content.message };
        });

        return paginatedResponse(res, { ...result, data }, pagination);

    } catch (error) {

        return handleError(res, error);
    }
}

// ================= ALERT SUMMARY =================

async function getAlertSummary(req, res) {

    try {

        const data = await model.getAlertSummary();

        return res.json({
            success: true,
            data
        });

    } catch (error) {

        return handleError(res, error);
    }
}

// ================= MARK AS READ =================

async function markAlertAsRead(req, res) {

    try {

        const alertId = req.params.id;

        if (
            !/^\d{1,19}$/.test(alertId)
            || BigInt(alertId) <= 0n
            || BigInt(alertId) > 9223372036854775807n
        ) {

            throw createError('Invalid alert ID');
        }

        const updated = await model.markAlertAsRead(
            alertId
        );

        if (!updated) {

            throw createError(
                'Alert not found',
                404
            );
        }

        return res.json({

            success: true,

            message: 'Alert marked as read'
        });

    } catch (error) {

        return handleError(res, error);
    }
}

// ================= READ ALL =================

async function markAllAlertsAsRead(req, res) {

    try {

        const updated =
            await model.markAllAlertsAsRead();

        return res.json({

            success: true,

            message: 'All alerts marked as read',

            data: {
                updated
            }
        });

    } catch (error) {

        return handleError(res, error);
    }
}

module.exports = {

    getOverview,

    getSensorHistory,

    getSensorStatistics,

    getDeviceHistory,

    getAccessHistory,

    getAlerts,

    getAlertSummary,

    markAlertAsRead,

    markAllAlertsAsRead
};