const mongoose = require('mongoose');

/**
 * Assignment Model (stored in MongoDB)
 * Admins pre-insert assignments with their schema information and expected context.
 * The actual table data lives in PostgreSQL (sandbox DB).
 */
const tableSchemaSchema = new mongoose.Schema({
    tableName: { type: String, required: true },
    columns: [
        {
            name: { type: String, required: true },
            type: { type: String, required: true },
            constraints: { type: String, default: '' },
        },
    ],
    description: { type: String, default: '' },
    sampleRows: { type: Number, default: 5 },
});

const assignmentSchema = new mongoose.Schema(
    {
        title: { type: String, required: true, trim: true },
        description: { type: String, required: true },
        difficulty: {
            type: String,
            enum: ['easy', 'medium', 'hard'],
            default: 'easy',
        },
        topic: { type: String, required: true }, // e.g., "SELECT", "JOIN", "Aggregation"
        question: { type: String, required: true },
        hints: [{ type: String }], // Stored hints for LLM context (not shown to user directly)
        tableSchemas: [tableSchemaSchema], // Schema info pointing to sandbox PostgreSQL tables
        expectedConceptsToUse: [{ type: String }], // e.g., ["GROUP BY", "HAVING"]
        isActive: { type: Boolean, default: true },
        createdBy: { type: String, default: 'admin' },
        tags: [{ type: String }],
    },
    { timestamps: true }
);

assignmentSchema.index({ difficulty: 1, isActive: 1 });
assignmentSchema.index({ topic: 1 });

module.exports = mongoose.model('Assignment', assignmentSchema);
