
const express = require('express');

const {
    rateLimit
} = require('express-rate-limit');

const controller = require(
    '../controllers/auth.controller'
);

const {
    authenticate,
    authorize
} = require('../middlewares/auth.middleware');

const router = express.Router();

// ================= RATE LIMIT =================

const authLimiter = rateLimit({

    windowMs: 15 * 60 * 1000,

    limit: 20,

    standardHeaders: true,

    legacyHeaders: false,

    message: {
        success: false,
        message: 'Too many attempts. Try again later.'
    }
});

// ================= PUBLIC ROUTES =================

router.post(
    '/register',
    authLimiter,
    controller.register
);

router.post(
    '/login',
    authLimiter,
    controller.login
);

// ================= PROTECTED ROUTES =================

router.get(
    '/me',
    authenticate,
    controller.getMe
);

router.put(
    '/profile',
    authenticate,
    controller.updateProfile
);

router.put(
    '/change-password',
    authenticate,
    authLimiter,
    controller.changePassword
);

// ================= ADMIN ROUTES =================

router.get(
    '/users',
    authenticate,
    authorize('ADMIN'),
    controller.getUsers
);

module.exports = router;