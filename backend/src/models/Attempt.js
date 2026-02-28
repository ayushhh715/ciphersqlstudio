const mongoose = require('mongoose');

/**
 * Attempt Model: Tracks every SQL query a user submits per assignment.
 * This is the "save user attempts" optional feature.
 */
const attemptSchema = new mongoose.Schema(
    {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        assignment: { type: mongoose.Schema.Types.ObjectId, ref: 'Assignment', required: true },
        sqlQuery: { type: String, required: true },
        status: {
            type: String,
            enum: ['success', 'error', 'partial'],
            default: 'success',
        },
        errorMessage: { type: String, default: null },
        rowCount: { type: Number, default: 0 },
        executionTimeMs: { type: Number, default: 0 },
        hintsUsed: { type: Number, default: 0 },
    },
    { timestamps: true }
);

attemptSchema.index({ user: 1, assignment: 1 });

module.exports = mongoose.model('Attempt', attemptSchema);
