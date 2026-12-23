const express = require('express');
const { getTeam, getTeamMemberById, updateMemberRole } = require('../controllers/teamController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/', getTeam);
router.get('/:id', getTeamMemberById);
router.patch('/:id/role', authorize('admin'), updateMemberRole);

module.exports = router;
