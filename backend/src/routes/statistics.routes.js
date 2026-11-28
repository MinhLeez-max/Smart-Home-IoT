
const express = require('express');

const controller = require(
    '../controllers/statistics.controller'
);

const router = express.Router();

// ================= STATISTICS =================

router.get(
    '/statistics/overview',
    controller.getOverview
);

// ================= SENSORS =================

router.get(
    '/sensors/:id/history',
    controller.getSensorHistory
);

router.get(
    '/sensors/:id/statistics',
    controller.getSensorStatistics
);

// ================= HISTORY =================

router.get(
    '/history/devices',
    controller.getDeviceHistory
);

router.get(
    '/history/access',
    controller.getAccessHistory
);

// ================= ALERTS =================

router.get(
    '/alerts/summary',
    controller.getAlertSummary
);

router.get(
    '/alerts',
    controller.getAlerts
);

router.put(
    '/alerts/read-all',
    controller.markAllAlertsAsRead
);

router.put(
    '/alerts/:id/read',
    controller.markAlertAsRead
);

module.exports = router;