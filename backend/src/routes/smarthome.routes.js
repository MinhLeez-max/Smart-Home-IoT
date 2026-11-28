
const express = require('express');

const controller = require(
    '../controllers/smarthome.controller'
);

const router = express.Router();

// ================= ROOMS =================

router.get(
    '/rooms',
    controller.getRooms
);

router.get(
    '/rooms/:id',
    controller.getRoomDetail
);

router.get(
    '/rooms/:id/devices',
    controller.getRoomDevices
);

router.get(
    '/rooms/:id/sensors',
    controller.getRoomSensors
);

// ================= DEVICES =================

router.get(
    '/devices',
    controller.getDevices
);

router.get(
    '/devices/:id',
    controller.getDeviceDetail
);

// ================= SENSORS =================

router.get(
    '/sensors/:id/latest',
    controller.getLatestSensor
);

// ================= CONTROLLERS =================

router.get(
    '/controllers',
    controller.getControllers
);

// ================= DASHBOARD =================

router.get(
    '/dashboard',
    controller.getDashboard
);

module.exports = router;
