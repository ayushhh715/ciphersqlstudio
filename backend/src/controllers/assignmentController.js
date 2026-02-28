const Assignment = require('../models/Assignment');

/**
 * GET /api/assignments
 * List all active assignments (with optional difficulty filter)
 */
const listAssignments = async (req, res) => {
    try {
        const { difficulty, topic } = req.query;
        const filter = { isActive: true };
        if (difficulty) filter.difficulty = difficulty;
        if (topic) filter.topic = new RegExp(topic, 'i');

        const assignments = await Assignment.find(filter)
            .select('title description difficulty topic tags createdAt')
            .sort({ createdAt: -1 })
            .lean();

        res.json({ success: true, count: assignments.length, assignments });
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch assignments.' });
    }
};

/**
 * GET /api/assignments/:id
 * Get a single assignment with full details (question, schema info)
 */
const getAssignment = async (req, res) => {
    try {
        const assignment = await Assignment.findOne({
            _id: req.params.id,
            isActive: true,
        }).lean();

        if (!assignment) {
            return res.status(404).json({ error: 'Assignment not found.' });
        }

        res.json({ success: true, assignment });
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch assignment.' });
    }
};

/**
 * POST /api/assignments  (Admin only)
 * Create a new assignment
 */
const createAssignment = async (req, res) => {
    try {
        const {
            title,
            description,
            difficulty,
            topic,
            question,
            hints,
            tableSchemas,
            expectedConceptsToUse,
            tags,
        } = req.body;

        const assignment = await Assignment.create({
            title,
            description,
            difficulty,
            topic,
            question,
            hints: hints || [],
            tableSchemas: tableSchemas || [],
            expectedConceptsToUse: expectedConceptsToUse || [],
            tags: tags || [],
            createdBy: req.user?.username || 'admin',
        });

        res.status(201).json({ success: true, assignment });
    } catch (err) {
        res.status(400).json({ error: err.message || 'Failed to create assignment.' });
    }
};

module.exports = { listAssignments, getAssignment, createAssignment };
