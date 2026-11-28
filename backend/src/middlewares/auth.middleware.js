
const jwt = require('jsonwebtoken');
const model = require('../models/auth.model');

// ================= AUTHENTICATION =================

async function authenticate(req, res, next) {

    const authorization =
        req.headers.authorization || '';

    const matched = authorization.match(
        /^Bearer\s+(\S+)$/i
    );

    if (!matched) {

        return res.status(401).json({
            success: false,
            message: 'Access token is required'
        });
    }

    const token = matched[1];

    const secret = process.env.JWT_SECRET;

    if (!secret || secret.length < 32) {

        return res.status(500).json({
            success: false,
            message: 'Authentication configuration error'
        });
    }

    let decoded;

    try {

        decoded = jwt.verify(
            token,
            secret,
            {
                algorithms: ['HS256'],
                issuer: 'smarthome-backend',
                audience: 'smarthome-mobile'
            }
        );

    } catch (error) {

        return res.status(401).json({
            success: false,
            message: error.name === 'TokenExpiredError'
                ? 'Access token has expired'
                : 'Invalid access token'
        });
    }

    if (
        !Number.isInteger(decoded.userId)
        || decoded.userId <= 0
        || decoded.userId > 2147483647
    ) {

        return res.status(401).json({
            success: false,
            message: 'Invalid token payload'
        });
    }

    try {

        const user = await model.findById(
            decoded.userId
        );

        if (!user || !user.IsActive) {

            return res.status(401).json({
                success: false,
                message: 'Account is unavailable'
            });
        }

        req.user = user;

        next();

    } catch (error) {

        next(error);
    }
}

// ================= AUTHORIZATION =================

function authorize(...roles) {

    return (req, res, next) => {

        if (!req.user) {

            return res.status(401).json({
                success: false,
                message: 'Authentication required'
            });
        }

        if (!roles.includes(req.user.RoleName)) {

            return res.status(403).json({
                success: false,
                message: 'Permission denied'
            });
        }

        next();
    };
}

module.exports = {
    authenticate,
    authorize
};