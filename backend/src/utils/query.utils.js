
function createError(message, status = 400) {

    const error = new Error(message);
    error.status = status;

    return error;
}

// ================= VALIDATE ID =================

function parseId(value) {

    if (!/^\d+$/.test(String(value))) {

        throw createError('Invalid ID');
    }

    const id = Number(value);

    if (
        !Number.isSafeInteger(id)
        || id <= 0
        || id > 2147483647
    ) {

        throw createError('Invalid ID');
    }

    return id;
}

// ================= PAGINATION =================

function getPagination(query) {

    const page = Number(query.page ?? 1);
    const limit = Number(query.limit ?? 20);

    if (
        !Number.isInteger(page)
        || page < 1
        || page > 100000
        || !Number.isInteger(limit)
        || limit < 1
        || limit > 100
    ) {

        throw createError('Invalid pagination');
    }

    return {
        page,
        limit,
        offset: (page - 1) * limit
    };
}

// ================= TIME RANGE =================

function getTimeRange(range = '24h') {

    const ranges = {

        '1h': {
            hours: 1,
            bucketMinutes: 5
        },

        '24h': {
            hours: 24,
            bucketMinutes: 60
        },

        '7d': {
            hours: 168,
            bucketMinutes: 1440
        },

        '30d': {
            hours: 720,
            bucketMinutes: 1440
        }
    };

    if (!Object.hasOwn(ranges, range)) {

        throw createError('Invalid time range');
    }

    const config = ranges[range];

    const to = new Date();

    const from = new Date(
        to.getTime()
        - config.hours * 60 * 60 * 1000
    );

    return {

        range,

        from,

        to,

        bucketMinutes: config.bucketMinutes
    };
}

// ================= BOOLEAN FILTER =================

function parseBoolean(value) {

    if (value === undefined) return null;

    if (value === 'true') return true;

    if (value === 'false') return false;

    throw createError('Invalid boolean filter');
}

module.exports = {

    createError,

    parseId,

    getPagination,

    getTimeRange,

    parseBoolean
};
