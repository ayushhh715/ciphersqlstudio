const { getPool } = require('../config/postgres');
const { validateQuery } = require('../utils/querySanitizer');
const Attempt = require('../models/Attempt');
const Assignment = require('../models/Assignment');

/**
 * POST /api/query/execute
 * Execute a SQL SELECT query against the sandbox PostgreSQL database.
 *
 * Flow:
 *  1. Validate request body
 *  2. Sanitize and validate SQL query (security check)
 *  3. Fetch assignment metadata from MongoDB
 *  4. Execute query on PostgreSQL sandbox (with 10s timeout)
 *  5. Persist attempt to MongoDB (if user is authenticated)
 *  6. Return results
 */
const executeQuery = async (req, res) => {
    const { assignmentId, sqlQuery } = req.body;

    // --- Step 1: Input validation ---
    if (!assignmentId || !sqlQuery) {
        return res.status(400).json({ error: 'assignmentId and sqlQuery are required.' });
    }

    // --- Step 2: SQL Security validation ---
    const { valid, error: validationError, sanitized } = validateQuery(sqlQuery);
    if (!valid) {
        return res.status(400).json({ error: validationError, type: 'validation_error' });
    }

    // --- Step 3: Get assignment context ---
    let assignment;
    try {
        assignment = await Assignment.findById(assignmentId).lean();
        if (!assignment) {
            return res.status(404).json({ error: 'Assignment not found.' });
        }
    } catch (err) {
        return res.status(500).json({ error: 'Failed to load assignment.' });
    }

    // --- Step 4: Execute on PostgreSQL sandbox ---
    const pool = getPool();
    const startTime = Date.now();
    let queryResult, executionTimeMs, attemptStatus, errorMessage;

    try {
        // Set a statement timeout to prevent long-running queries (DoS protection)
        const client = await pool.connect();
        try {
            await client.query('SET statement_timeout = 10000'); // 10 seconds
            const result = await client.query(sanitized);
            executionTimeMs = Date.now() - startTime;
            attemptStatus = 'success';

            queryResult = {
                rows: result.rows,
                fields: result.fields.map((f) => ({
                    name: f.name,
                    dataTypeID: f.dataTypeID,
                })),
                rowCount: result.rowCount,
                executionTimeMs,
            };
        } finally {
            client.release();
        }
    } catch (pgErr) {
        executionTimeMs = Date.now() - startTime;
        attemptStatus = 'error';
        errorMessage = pgErr.message;

        // Return the PostgreSQL error to help the user debug
        await persistAttempt({ req, assignmentId, sqlQuery: sanitized, status: 'error', errorMessage, executionTimeMs, rowCount: 0 });
        return res.status(200).json({
            success: false,
            type: 'execution_error',
            error: pgErr.message,
            executionTimeMs,
        });
    }

    // --- Step 5: Persist attempt ---
    await persistAttempt({
        req,
        assignmentId,
        sqlQuery: sanitized,
        status: attemptStatus,
        errorMessage: null,
        executionTimeMs,
        rowCount: queryResult.rowCount,
    });

    // --- Step 6: Return results ---
    res.json({ success: true, result: queryResult });
};

/**
 * GET /api/query/sampledata/:assignmentId
 * Fetch sample data for all tables in the assignment from PostgreSQL sandbox.
 */
const getSampleData = async (req, res) => {
    const { assignmentId } = req.params;
    const { limit = 10 } = req.query;

    const rowLimit = Math.min(parseInt(limit, 10) || 10, 50); // Max 50 rows

    try {
        const assignment = await Assignment.findById(assignmentId).lean();
        if (!assignment) {
            return res.status(404).json({ error: 'Assignment not found.' });
        }

        const pool = getPool();
        const sampleData = {};

        for (const tableSchema of assignment.tableSchemas || []) {
            const client = await pool.connect();
            try {
                await client.query('SET statement_timeout = 5000');
                const result = await client.query(
                    `SELECT * FROM "${tableSchema.tableName}" LIMIT $1`,
                    [rowLimit]
                );
                sampleData[tableSchema.tableName] = {
                    columns: result.fields.map((f) => f.name),
                    rows: result.rows,
                    totalShown: result.rowCount,
                    schema: tableSchema,
                };
            } catch (err) {
                sampleData[tableSchema.tableName] = {
                    error: `Could not fetch data: ${err.message}`,
                    schema: tableSchema,
                };
            } finally {
                client.release();
            }
        }

        res.json({ success: true, sampleData });
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch sample data.' });
    }
};

/**
 * GET /api/query/attempts/:assignmentId
 * Get the authenticated user's past attempts for an assignment.
 */
const getAttempts = async (req, res) => {
    if (!req.user) {
        return res.status(401).json({ error: 'Authentication required to view attempts.' });
    }

    try {
        const attempts = await Attempt.find({
            user: req.user._id,
            assignment: req.params.assignmentId,
        })
            .sort({ createdAt: -1 })
            .limit(20)
            .lean();

        res.json({ success: true, attempts });
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch attempts.' });
    }
};

/**
 * Internal helper: Persist a query attempt to MongoDB.
 */
const persistAttempt = async ({ req, assignmentId, sqlQuery, status, errorMessage, executionTimeMs, rowCount }) => {
    if (!req.user) return; // Only persist for authenticated users
    try {
        await Attempt.create({
            user: req.user._id,
            assignment: assignmentId,
            sqlQuery,
            status,
            errorMessage,
            executionTimeMs,
            rowCount,
        });
    } catch (_) {
        // Non-fatal: don't fail the request if attempt persistence fails
    }
};

module.exports = { executeQuery, getSampleData, getAttempts };
