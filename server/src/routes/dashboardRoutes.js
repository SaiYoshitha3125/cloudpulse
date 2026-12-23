const express = require('express');
const { getStats, getAnalytics, getRecentIncidents } = require('../controllers/dashboardController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/stats', getStats);
router.get('/analytics', getAnalytics);
router.get('/recent-incidents', getRecentIncidents);

module.exports = router;
