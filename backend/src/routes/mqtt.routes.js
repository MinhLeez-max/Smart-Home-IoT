
const express = require('express');

const router = express.Router();

const {
    getMQTTStatus
} = require('../mqtt/mqttClient');

const {
    getAllControllers,
    getRoomData,
    getSummary
} = require('../services/mqtt.service');

// GET /api/mqtt/status

router.get('/status', (req, res) => {

    res.json({
        success: true,
        ...getMQTTStatus()
    });
});

// GET /api/mqtt/summary

router.get('/summary', (req, res) => {

    res.json({
        success: true,
        mqtt: getMQTTStatus(),
        data: getSummary()
    });
});

// GET /api/mqtt/controllers

router.get('/controllers', (req, res) => {

    const controllers = getAllControllers();

    res.json({
        success: true,
        total: controllers.length,
        data: controllers
    });
});

// GET /api/mqtt/rooms/:room

router.get('/rooms/:room', (req, res) => {

    const room = getRoomData(req.params.room);

    if (!room) {

        return res.status(404).json({
            success: false,
            message: 'Room not found'
        });
    }

    res.json({
        success: true,
        data: room
    });
});

module.exports = router;
