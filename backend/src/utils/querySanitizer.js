/**
 * SQL Query Sanitizer & Validator
 * Protects the sandbox PostgreSQL from destructive operations.
 * Only SELECT statements are allowed for students.
 */

// Forbidden keywords that could modify data or database structure
const FORBIDDEN_PATTERNS = [
    /\bDROP\b/i,
    /\bDELETE\b/i,
    /\bTRUNCATE\b/i,
    /\bINSERT\b/i,
    /\bUPDATE\b/i,
    /\bALTER\b/i,
    /\bCREATE\b/i,
    /\bGRANT\b/i,
    /\bREVOKE\b/i,
    /\bEXECUTE\b/i,
    /\bEXEC\b/i,
    /\bDO\b\s+\$\$/i,   // PL/pgSQL blocks
    /\bCOPY\b/i,
    /\bpg_sleep\b/i,     // Time-based blind injection
    /\bpg_read_file\b/i,
    /\bpg_ls_dir\b/i,
    /\bpg_terminate_backend\b/i,
    /\bpg_cancel_backend\b/i,
    /\binformation_schema\b/i, // Prevent schema enumeration
    /\bpg_catalog\b/i,
    /--.*$/m,             // Inline SQL comments (could hide injections)
    /\/\*[\s\S]*?\*\//,   // Block comments
    /;\s*\w/,             // Multiple statements (stacked queries)
];

// Maximum query length to prevent DoS
const MAX_QUERY_LENGTH = 2000;

/**
 * Sanitize and validate SQL query.
 * @param {string} query - Raw SQL input from user
 * @returns {{ valid: boolean, error?: string, sanitized?: string }}
 */
const validateQuery = (query) => {
    if (!query || typeof query !== 'string') {
        return { valid: false, error: 'Query must be a non-empty string.' };
    }

    const trimmed = query.trim();

    if (trimmed.length === 0) {
        return { valid: false, error: 'Query cannot be empty.' };
    }

    if (trimmed.length > MAX_QUERY_LENGTH) {
        return { valid: false, error: `Query is too long. Maximum ${MAX_QUERY_LENGTH} characters allowed.` };
    }

    // Must start with SELECT (only SELECT queries permitted)
    if (!/^SELECT\b/i.test(trimmed)) {
        return {
            valid: false,
            error: 'Only SELECT queries are allowed. Data modification and DDL statements are not permitted.',
        };
    }

    // Check for forbidden patterns
    for (const pattern of FORBIDDEN_PATTERNS) {
        if (pattern.test(trimmed)) {
            return {
                valid: false,
                error: `Query contains a forbidden keyword or pattern. Only read-only SELECT statements are permitted.`,
            };
        }
    }

    return { valid: true, sanitized: trimmed };
};

module.exports = { validateQuery };
