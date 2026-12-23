const express = require('express');
const {
  getIncidents,
  createIncident,
  getIncidentById,
  updateIncident,
  updateIncidentStatus,
  assignIncident,
  deleteIncident,
} = require('../controllers/incidentController');
const { getComments, addComment } = require('../controllers/commentController');
const {
  createIncidentValidator,
  updateIncidentValidator,
  statusValidator,
  assignValidator,
  commentValidator,
} = require('../validators/incidentValidator');
const validateRequest = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/', getIncidents);
router.post('/', createIncidentValidator, validateRequest, createIncident);
router.get('/:id', getIncidentById);
router.put('/:id', updateIncidentValidator, validateRequest, updateIncident);
router.patch('/:id/status', statusValidator, validateRequest, updateIncidentStatus);
router.patch('/:id/assign', authorize('admin'), assignValidator, validateRequest, assignIncident);
router.delete('/:id', authorize('admin'), deleteIncident);

router.get('/:id/comments', getComments);
router.post('/:id/comments', commentValidator, validateRequest, addComment);

module.exports = router;
