const express = require('express');
const {
  getServices,
  createService,
  getServiceById,
  updateService,
  deleteService,
} = require('../controllers/serviceController');
const { createServiceValidator, updateServiceValidator } = require('../validators/serviceValidator');
const validateRequest = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/', getServices);
router.post('/', authorize('admin'), createServiceValidator, validateRequest, createService);
router.get('/:id', getServiceById);
router.put('/:id', authorize('admin'), updateServiceValidator, validateRequest, updateService);
router.delete('/:id', authorize('admin'), deleteService);

module.exports = router;
