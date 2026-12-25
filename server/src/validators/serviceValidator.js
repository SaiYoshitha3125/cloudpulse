const { body } = require('express-validator');

const createServiceValidator = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Service name is required')
    .isLength({ max: 100 })
    .withMessage('Service name cannot exceed 100 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),
  body('environment')
    .optional()
    .isIn(['production', 'staging', 'development'])
    .withMessage('Environment must be production, staging, or development'),
  body('status')
    .optional()
    .isIn(['operational', 'degraded', 'down'])
    .withMessage('Status must be operational, degraded, or down'),
  body('endpoint')
    .optional({ checkFalsy: true })
    .trim()
    .isURL({ protocols: ['http', 'https'], require_protocol: true })
    .withMessage('Endpoint must be a valid URL starting with http:// or https://'),
];

const updateServiceValidator = [
  body('name')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Service name cannot be empty')
    .isLength({ max: 100 })
    .withMessage('Service name cannot exceed 100 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),
  body('environment')
    .optional()
    .isIn(['production', 'staging', 'development'])
    .withMessage('Environment must be production, staging, or development'),
  body('status')
    .optional()
    .isIn(['operational', 'degraded', 'down'])
    .withMessage('Status must be operational, degraded, or down'),
  body('endpoint')
    .optional({ checkFalsy: true })
    .trim()
    .isURL({ protocols: ['http', 'https'], require_protocol: true })
    .withMessage('Endpoint must be a valid URL starting with http:// or https://'),
];

module.exports = { createServiceValidator, updateServiceValidator };
