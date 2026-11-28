
const {
    sql,
    getPool
} = require('../config/database');

// ================= FIND BY EMAIL =================

async function findByEmail(email) {

    const pool = await getPool();

    const result = await pool.request()
        .input('email', sql.VarChar(255), email)
        .query(`
            SELECT
                u.UserId,
                u.FullName,
                u.Email,
                u.PasswordHash,
                u.Phone,
                u.IsActive,
                u.CreatedAt,
                u.UpdatedAt,
                r.RoleName
            FROM Users u
            JOIN Roles r
                ON u.RoleId = r.RoleId
            WHERE u.Email = @email
        `);

    return result.recordset[0] || null;
}

// ================= FIND BY ID =================

async function findById(userId) {

    const pool = await getPool();

    const result = await pool.request()
        .input('id', sql.Int, userId)
        .query(`
            SELECT
                u.UserId,
                u.FullName,
                u.Email,
                u.Phone,
                u.IsActive,
                u.CreatedAt,
                u.UpdatedAt,
                r.RoleName
            FROM Users u
            JOIN Roles r
                ON u.RoleId = r.RoleId
            WHERE u.UserId = @id
        `);

    return result.recordset[0] || null;
}

// ================= CREATE USER =================

async function createUser(data) {

    const pool = await getPool();

    const result = await pool.request()
        .input('fullName', sql.NVarChar(100), data.fullName)
        .input('email', sql.VarChar(255), data.email)
        .input('passwordHash', sql.VarChar(255), data.passwordHash)
        .input('phone', sql.VarChar(20), data.phone)
        .query(`
            DECLARE @roleId INT;

            SELECT @roleId = RoleId
            FROM Roles
            WHERE RoleName = 'USER';

            INSERT INTO Users (
                RoleId,
                FullName,
                Email,
                PasswordHash,
                Phone
            )
            OUTPUT INSERTED.UserId
            VALUES (
                @roleId,
                @fullName,
                @email,
                @passwordHash,
                @phone
            );
        `);

    return findById(
        result.recordset[0].UserId
    );
}

// ================= UPDATE PROFILE =================

async function updateProfile(userId, data) {

    const pool = await getPool();

    await pool.request()
        .input('id', sql.Int, userId)
        .input('fullName', sql.NVarChar(100), data.fullName)
        .input('phone', sql.VarChar(20), data.phone)
        .query(`
            UPDATE Users
            SET FullName = @fullName,
                Phone = @phone,
                UpdatedAt = SYSUTCDATETIME()
            WHERE UserId = @id
        `);

    return findById(userId);
}

// ================= UPDATE PASSWORD =================

async function updatePassword(
    userId,
    oldHash,
    newHash
) {

    const pool = await getPool();

    const result = await pool.request()
        .input('id', sql.Int, userId)
        .input('oldHash', sql.VarChar(255), oldHash)
        .input('newHash', sql.VarChar(255), newHash)
        .query(`
            UPDATE Users
            SET PasswordHash = @newHash,
                UpdatedAt = SYSUTCDATETIME()
            WHERE UserId = @id
              AND PasswordHash = @oldHash
        `);

    return result.rowsAffected[0] === 1;
}

// ================= GET ALL USERS =================

async function getUsers() {

    const pool = await getPool();

    const result = await pool.request().query(`
        SELECT
            u.UserId,
            u.FullName,
            u.Email,
            u.Phone,
            u.IsActive,
            u.CreatedAt,
            r.RoleName
        FROM Users u
        JOIN Roles r
            ON u.RoleId = r.RoleId
        ORDER BY u.UserId
    `);

    return result.recordset;
}

module.exports = {
    findByEmail,
    findById,
    createUser,
    updateProfile,
    updatePassword,
    getUsers
};
