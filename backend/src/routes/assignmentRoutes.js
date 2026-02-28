const express = require('express');
const { listAssignments, getAssignment, createAssignment } = require('../controllers/assignmentController');
const { optionalAuth, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.get('/', optionalAuth, listAssignments);
router.get('/:id', optionalAuth, getAssignment);
router.post('/', adminOnly, createAssignment);

module.exports = router;
