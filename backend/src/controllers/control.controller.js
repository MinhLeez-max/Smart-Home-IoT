
const service = require('../services/control.service');

// ================= VALIDATE ID =================

function parseId(value) {

    if (!/^\d+$/.test(String(value))) {
        return null;
    }

    const id = Number(value);

    if (!Number.isInteger(id)
        || id <= 0
        || id > 2147483647) {

        return null;
    }

    return id;
}

// ================= ERROR HANDLER =================

function handleError(res, error) {

    console.error(
        '[CONTROL ERROR]',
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

// ================= CONTROL DEVICE =================

async function controlDevice(req, res) {

    try {

        const deviceId = parseId(req.params.id);

        if (!deviceId) {

            return res.status(400).json({

                success: false,

                message: 'Invalid device ID'
            });
        }

        const { value } = req.body || {};

        const data = await service.controlDevice(
            deviceId,
            value
        );

        return res.status(202).json({

            success: true,

            message: 'Command sent. Waiting for ESP32 state.',

            data
        });

    } catch (error) {

        return handleError(res, error);
    }
}

// ================= CHANGE MODE =================

async function changeMode(req, res) {

    try {

        const controllerId =
            parseId(req.params.id);

        if (!controllerId) {

            return res.status(400).json({

                success: false,

                message: 'Invalid controller ID'
            });
        }

        const { mode } = req.body || {};

        const data = await service.changeMode(
            controllerId,
            mode
        );

        return res.status(202).json({

            success: true,

            message: 'Mode command sent',

            data
        });

    } catch (error) {

        return handleError(res, error);
    }
}

module.exports = {
    controlDevice,
    changeMode
};