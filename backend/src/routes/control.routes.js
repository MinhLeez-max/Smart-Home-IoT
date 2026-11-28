
const express = require('express');

const controller = require(
    '../controllers/control.controller'
);

const router = express.Router();

// POST /api/devices/:id/control

router.post(
    '/devices/:id/control',
    controller.controlDevice
);

// POST /api/controllers/:id/mode

router.post(
    '/controllers/:id/mode',
    controller.changeMode
);

module.exports = router;