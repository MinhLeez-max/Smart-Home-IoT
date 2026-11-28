
const service = require('../services/auth.service');
const model = require('../models/auth.model');

// ================= ERROR HANDLER =================

function handleError(res, error) {

    const status = error.status || 500;

    console.error(
        '[AUTH ERROR]',
        error.message
    );

    return res.status(status).json({
        success: false,
        message: status === 500
            ? 'Internal server error'
            : error.message
    });
}

// ================= REGISTER =================

async function register(req, res) {

    try {

        const user = await service.register(
            req.body || {}
        );

        return res.status(201).json({
            success: true,
            message: 'Registration successful',
            data: user
        });

    } catch (error) {

        return handleError(res, error);
    }
}

// ================= LOGIN =================

async function login(req, res) {

    try {

        const data = await service.login(
            req.body || {}
        );

        return res.json({
            success: true,
            message: 'Login successful',
            data
        });

    } catch (error) {

        return handleError(res, error);
    }
}

// ================= GET ME =================

async function getMe(req, res) {

    return res.json({
        success: true,
        data: req.user
    });
}

// ================= UPDATE PROFILE =================

async function updateProfile(req, res) {

    try {

        const data = await service.updateProfile(
            req.user.UserId,
            req.body || {}
        );

        return res.json({
            success: true,
            message: 'Profile updated successfully',
            data
        });

    } catch (error) {

        return handleError(res, error);
    }
}

// ================= CHANGE PASSWORD =================

async function changePassword(req, res) {

    try {

        await service.changePassword(
            req.user.UserId,
            req.body || {}
        );

        return res.json({
            success: true,
            message: 'Password changed successfully'
        });

    } catch (error) {

        return handleError(res, error);
    }
}

// ================= GET USERS =================

async function getUsers(req, res) {

    try {

        const users = await model.getUsers();

        return res.json({
            success: true,
            total: users.length,
            data: users
        });

    } catch (error) {

        return handleError(res, error);
    }
}

module.exports = {
    register,
    login,
    getMe,
    updateProfile,
    changePassword,
    getUsers
};