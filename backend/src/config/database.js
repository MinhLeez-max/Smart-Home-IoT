
const sql = require('mssql');

const config = {
    server: process.env.DB_SERVER,

    port: Number(process.env.DB_PORT || 1433),

    database: process.env.DB_NAME,

    user: process.env.DB_USER,

    password: process.env.DB_PASSWORD,

    options: {
        encrypt: process.env.DB_ENCRYPT === 'true',

        trustServerCertificate:
            process.env.DB_TRUST_CERT === 'true'
    },

    pool: {
        max: 10,
        min: 0,
        idleTimeoutMillis: 30000
    },

    connectionTimeout: 15000,

    requestTimeout: 30000
};

let poolPromise = null;

function connectDB() {

    if (!poolPromise) {

        const pool = new sql.ConnectionPool(config);

        pool.on('error', (error) => {
            console.error(
                'SQL Server pool error:',
                error.message
            );
        });

        poolPromise = pool.connect()
            .then((connectedPool) => {

                console.log(
                    'SQL Server connected successfully!'
                );

                return connectedPool;
            })
            .catch((error) => {

                poolPromise = null;

                console.error(
                    'SQL Server connection failed:',
                    error.message
                );

                throw error;
            });
    }

    return poolPromise;
}

async function getPool() {

    return connectDB();
}

async function closeDB() {

    if (poolPromise) {

        const pool = await poolPromise;

        await pool.close();

        poolPromise = null;
    }
}

module.exports = {
    sql,
    connectDB,
    getPool,
    closeDB
};
