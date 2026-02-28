const { Pool } = require('pg');

let pool = null;

/**
 * Get or create a PostgreSQL pool for the sandbox database.
 * Each assignment can optionally override the database name via sandboxDb.
 */
const getPool = (dbName = null) => {
    const database = dbName || process.env.PG_DATABASE || 'ciphersql_sandbox';
    if (!pool) {
        pool = new Pool({
            host: process.env.PG_HOST || 'localhost',
            port: parseInt(process.env.PG_PORT || '5432', 10),
            user: process.env.PG_USER || 'postgres',
            password: process.env.PG_PASSWORD || '',
            database,
            max: 10,
            idleTimeoutMillis: 30000,
            connectionTimeoutMillis: 5000,
        });

        pool.on('error', (err) => {
            console.error('[PostgreSQL] Pool error:', err.message);
        });

        console.log(`[PostgreSQL] Pool created for database: ${database}`);
    }
    return pool;
};

module.exports = { getPool };
