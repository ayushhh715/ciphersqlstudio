const { GoogleGenerativeAI } = require('@google/generative-ai');
const Assignment = require('../models/Assignment');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

/**
 * POST /api/hint
 * Generate an intelligent SQL hint (NOT a solution) using Gemini LLM.
 *
 * Prompt engineering ensures:
 * - The LLM guides the user's thinking, not gives away the answer
 * - The hint is contextually aware of the assignment and user's current query
 */
const getHint = async (req, res) => {
    const { assignmentId, currentQuery, errorMessage } = req.body;

    if (!assignmentId) {
        return res.status(400).json({ error: 'assignmentId is required.' });
    }

    // Fetch assignment for context
    let assignment;
    try {
        assignment = await Assignment.findById(assignmentId).lean();
        if (!assignment) {
            return res.status(404).json({ error: 'Assignment not found.' });
        }
    } catch (err) {
        return res.status(500).json({ error: 'Failed to load assignment context.' });
    }

    // Build table schema context string
    const schemaContext = (assignment.tableSchemas || [])
        .map((t) => {
            const cols = t.columns.map((c) => `  ${c.name} ${c.type}${c.constraints ? ' ' + c.constraints : ''}`).join(',\n');
            return `Table: ${t.tableName}\nColumns:\n${cols}`;
        })
        .join('\n\n');

    const conceptsContext = assignment.expectedConceptsToUse?.length
        ? `Key SQL concepts this question tests: ${assignment.expectedConceptsToUse.join(', ')}.`
        : '';

    const queryContext = currentQuery
        ? `The student has written this SQL query so far:\n\`\`\`sql\n${currentQuery}\n\`\`\``
        : 'The student has not written any query yet.';

    const errorContext = errorMessage
        ? `The query produced this error: "${errorMessage}"`
        : '';

    // Carefully engineered prompt to prevent solution leakage
    const prompt = `You are a SQL tutor for a learning platform called CipherSQLStudio. 
Your role is to help students think through SQL problems without giving them the complete answer.

IMPORTANT RULES:
1. NEVER write the complete SQL query that solves the problem.
2. NEVER show more than a small SQL fragment (3-4 words max) as an example.
3. Guide the student's thinking with questions and hints about WHAT to think about, not HOW to write it.
4. Keep hints concise (2-4 sentences max).
5. Use encouraging language.
6. If the student has an error, explain what the error means conceptually, not how to fix it directly.

ASSIGNMENT CONTEXT:
Title: ${assignment.title}
Question: ${assignment.question}
${conceptsContext}

DATABASE SCHEMA:
${schemaContext || 'No schema info available.'}

STUDENT CONTEXT:
${queryContext}
${errorContext}

Based on the above, provide a helpful hint that guides the student toward the solution without revealing it.`;

    try {
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
        const result = await model.generateContent(prompt);
        const hint = result.response.text();

        res.json({ success: true, hint: hint.trim() });
    } catch (err) {
        console.error('[Gemini] Error:', err.message);

        // Fallback hints if LLM API fails
        const fallbackHints = assignment.hints || [];
        const fallback = fallbackHints.length
            ? fallbackHints[Math.floor(Math.random() * fallbackHints.length)]
            : 'Think about which SQL clause would help you filter or group the data you need.';

        res.json({ success: true, hint: fallback, isFallback: true });
    }
};

module.exports = { getHint };
