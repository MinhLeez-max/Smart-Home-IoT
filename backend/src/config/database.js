const fs = require('node:fs');
const { Pool } = require('pg');

let poolPromise;

function connectDB() {
    if (!poolPromise) {
        const connectionString = process.env.DATABASE_URL;
        if (!connectionString) throw new Error('DATABASE_URL is required');

        const url = new URL(connectionString);
        for (const key of ['sslmode', 'sslcert', 'sslkey', 'sslrootcert', 'ssl']) {
            if (url.searchParams.has(key)) {
                throw new Error('Configure database TLS with DATABASE_CA_FILE, without SSL options in DATABASE_URL');
            }
        }

        const caFile = process.env.DATABASE_CA_FILE;
        const pool = new Pool({
            connectionString,
            ssl: caFile
                ? { ca: fs.readFileSync(caFile), rejectUnauthorized: true }
                : { rejectUnauthorized: true },
            max: 5,
            idleTimeoutMillis: 30000,
            connectionTimeoutMillis: 15000,
            statement_timeout: 30000
        });

        pool.on('error', error => {
            console.error('PostgreSQL pool error:', error.message);
        });

        poolPromise = pool.query('SELECT 1').then(() => pool).catch(async error => {
            poolPromise = null;
            await pool.end();
            throw error;
        });
    }
    return poolPromise;
}

async function closeDB() {
    if (poolPromise) {
        const pool = await poolPromise;
        await pool.end();
        poolPromise = null;
    }
}

async function withTransaction(work) {
    const pool = await connectDB();
    const client = await pool.connect();
    let releaseError;

    try {
        await client.query('BEGIN');
        const result = await work(client);
        await client.query('COMMIT');
        return result;
    } catch (error) {
        try {
            await client.query('ROLLBACK');
        } catch (rollbackError) {
            releaseError = rollbackError;
        }
        throw error;
    } finally {
        client.release(releaseError);
    }
}

module.exports = { connectDB, getPool: connectDB, closeDB, withTransaction };
