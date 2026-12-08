
const { getPool } = require('../config/database');

// ================= FIND BY EMAIL =================

async function findByEmail(email) {

    const pool = await getPool();

    const result = await pool.query(`
            SELECT
                u.UserId AS "UserId",
                u.FullName AS "FullName",
                u.Email AS "Email",
                u.PasswordHash AS "PasswordHash",
                u.Phone AS "Phone",
                u.IsActive AS "IsActive",
                u.CreatedAt AS "CreatedAt",
                u.UpdatedAt AS "UpdatedAt",
                r.RoleName AS "RoleName"
            FROM Users u
            JOIN Roles r
                ON u.RoleId = r.RoleId
            WHERE u.Email = $1
    `, [email]);

    return result.rows[0] || null;
}

// ================= FIND BY ID =================

async function findById(userId) {

    const pool = await getPool();

    const result = await pool.query(`
            SELECT
                u.UserId AS "UserId",
                u.FullName AS "FullName",
                u.Email AS "Email",
                u.Phone AS "Phone",
                u.IsActive AS "IsActive",
                u.CreatedAt AS "CreatedAt",
                u.UpdatedAt AS "UpdatedAt",
                r.RoleName AS "RoleName"
            FROM Users u
            JOIN Roles r
                ON u.RoleId = r.RoleId
            WHERE u.UserId = $1
    `, [userId]);

    return result.rows[0] || null;
}

// ================= CREATE USER =================

async function createUser(data) {

    const pool = await getPool();

    const result = await pool.query(`
            INSERT INTO Users (
                RoleId,
                FullName,
                Email,
                PasswordHash,
                Phone
            )
            SELECT RoleId, $1, $2, $3, $4
            FROM Roles
            WHERE RoleName = 'USER'
            RETURNING UserId AS "UserId"
    `, [data.fullName, data.email, data.passwordHash, data.phone]);

    return findById(
        result.rows[0].UserId
    );
}

// ================= UPDATE PROFILE =================

async function updateProfile(userId, data) {

    const pool = await getPool();

    await pool.query(`
            UPDATE Users
            SET FullName = $2,
                Phone = $3,
                UpdatedAt = now()
            WHERE UserId = $1
    `, [userId, data.fullName, data.phone]);

    return findById(userId);
}

// ================= UPDATE PASSWORD =================

async function updatePassword(
    userId,
    oldHash,
    newHash
) {

    const pool = await getPool();

    const result = await pool.query(`
            UPDATE Users
            SET PasswordHash = $3,
                UpdatedAt = now()
            WHERE UserId = $1
              AND PasswordHash = $2
    `, [userId, oldHash, newHash]);

    return result.rowCount === 1;
}

// ================= GET ALL USERS =================

async function getUsers() {

    const pool = await getPool();

    const result = await pool.query(`
        SELECT
            u.UserId AS "UserId",
            u.FullName AS "FullName",
            u.Email AS "Email",
            u.Phone AS "Phone",
            u.IsActive AS "IsActive",
            u.CreatedAt AS "CreatedAt",
            r.RoleName AS "RoleName"
        FROM Users u
        JOIN Roles r
            ON u.RoleId = r.RoleId
        ORDER BY u.UserId
    `);

    return result.rows;
}

module.exports = {
    findByEmail,
    findById,
    createUser,
    updateProfile,
    updatePassword,
    getUsers
};
