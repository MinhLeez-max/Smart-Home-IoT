
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const model = require('../models/auth.model');

const SALT_ROUNDS = 12;

// ================= ERROR HELPER =================

function createError(message, status = 400) {

    const error = new Error(message);

    error.status = status;

    return error;
}

// ================= VALIDATE PASSWORD =================

function validatePassword(password) {

    if (
        typeof password !== 'string'
        || password.length < 8
        || Buffer.byteLength(password, 'utf8') > 72
    ) {

        throw createError(
            'Password must have at least 8 characters and at most 72 bytes'
        );
    }
}

// ================= VALIDATE PROFILE =================

function validateProfile(fullName, phone) {

    if (
        typeof fullName !== 'string'
        || !fullName.trim()
        || fullName.trim().length > 100
    ) {

        throw createError('Invalid full name');
    }

    if (
        phone !== undefined
        && phone !== null
        && (
            typeof phone !== 'string'
            || phone.length > 20
            || (phone !== '' && !/^[0-9+ ()-]+$/.test(phone))
        )
    ) {

        throw createError('Invalid phone number');
    }
}

// ================= GENERATE TOKEN =================

function generateToken(user) {

    const secret = process.env.JWT_SECRET;

    if (!secret || secret.length < 32) {

        throw createError(
            'JWT configuration is invalid',
            500
        );
    }

    return jwt.sign(
        {
            userId: user.UserId
        },
        secret,
        {
            algorithm: 'HS256',
            expiresIn: process.env.JWT_EXPIRES_IN || '7d',
            issuer: 'smarthome-backend',
            audience: 'smarthome-mobile'
        }
    );
}

// ================= REGISTER =================

async function register(data) {

    const {
        fullName,
        email,
        password,
        phone
    } = data;

    validateProfile(fullName, phone);

    validatePassword(password);

    if (
        typeof email !== 'string'
        || email.trim().length > 255
        || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
        || !/^[\x21-\x7E]+$/.test(email.trim())
    ) {

        throw createError('Invalid email');
    }

    const normalizedEmail =
        email.trim().toLowerCase();

    const existingUser =
        await model.findByEmail(normalizedEmail);

    if (existingUser) {

        throw createError(
            'Email already exists',
            409
        );
    }

    const passwordHash = await bcrypt.hash(
        password,
        SALT_ROUNDS
    );

    try {

        return await model.createUser({
            fullName: fullName.trim(),
            email: normalizedEmail,
            passwordHash,
            phone: phone?.trim() || null
        });

    } catch (error) {

        if (
            error.number === 2601
            || error.number === 2627
        ) {

            throw createError(
                'Email already exists',
                409
            );
        }

        throw error;
    }
}

// ================= LOGIN =================

async function login(data) {

    const { email, password } = data;

    if (
        typeof email !== 'string'
        || typeof password !== 'string'
        || !email.trim()
        || email.trim().length > 255
        || !password
        || Buffer.byteLength(password, 'utf8') > 72
    ) {

        throw createError(
            'Invalid email or password'
        );
    }

    const user = await model.findByEmail(
        email.trim().toLowerCase()
    );

    if (!user || !user.IsActive) {

        throw createError(
            'Invalid email or password',
            401
        );
    }

    const matched = await bcrypt.compare(
        password,
        user.PasswordHash
    );

    if (!matched) {

        throw createError(
            'Invalid email or password',
            401
        );
    }

    const accessToken = generateToken(user);

    const {
        PasswordHash,
        ...safeUser
    } = user;

    return {
        accessToken,
        tokenType: 'Bearer',
        expiresIn: process.env.JWT_EXPIRES_IN || '7d',
        user: safeUser
    };
}

// ================= GET PROFILE =================

async function getProfile(userId) {

    const user = await model.findById(userId);

    if (!user) {

        throw createError(
            'User not found',
            404
        );
    }

    return user;
}

// ================= UPDATE PROFILE =================

async function updateProfile(userId, data) {

    const { fullName, phone } = data;

    validateProfile(fullName, phone);

    return model.updateProfile(userId, {
        fullName: fullName.trim(),
        phone: phone?.trim() || null
    });
}

// ================= CHANGE PASSWORD =================

async function changePassword(userId, data) {

    const {
        currentPassword,
        newPassword
    } = data;

    if (
        typeof currentPassword !== 'string'
        || !currentPassword
        || Buffer.byteLength(currentPassword, 'utf8') > 72
    ) {

        throw createError(
            'Current password is required'
        );
    }

    validatePassword(newPassword);

    if (currentPassword === newPassword) {

        throw createError(
            'New password must be different'
        );
    }

    const profile = await model.findById(userId);

    if (!profile) {

        throw createError(
            'User not found',
            404
        );
    }

    const user = await model.findByEmail(
        profile.Email
    );

    if (!user || !user.IsActive) {

        throw createError(
            'Account unavailable',
            401
        );
    }

    const matched = await bcrypt.compare(
        currentPassword,
        user.PasswordHash
    );

    if (!matched) {

        throw createError(
            'Current password is incorrect',
            400
        );
    }

    const passwordHash = await bcrypt.hash(
        newPassword,
        SALT_ROUNDS
    );

    const updated = await model.updatePassword(
        userId,
        user.PasswordHash,
        passwordHash
    );

    if (!updated) {

        throw createError(
            'Password changed concurrently. Please retry.',
            409
        );
    }
}

module.exports = {
    register,
    login,
    getProfile,
    updateProfile,
    changePassword
};
