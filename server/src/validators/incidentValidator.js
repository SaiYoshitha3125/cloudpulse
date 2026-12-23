const { body } = require('express-validator');

const createIncidentValidator = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Incident title is required')
    .isLength({ max: 160 })
    .withMessage('Title cannot exceed 160 characters'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Incident description is required')
    .isLength({ max: 3000 })
    .withMessage('Description cannot exceed 3000 characters'),
  body('severity')
    .notEmpty()
    .withMessage('Severity level is required')
    .isIn(['critical', 'high', 'medium', 'low'])
    .withMessage('Severity must be critical, high, medium, or low'),
  body('service')
    .notEmpty()
    .withMessage('Associated service is required')
    .isMongoId()
    .withMessage('Invalid service ID'),
  body('assignedTo')
    .optional({ nullable: true, checkFalsy: true })
    .isMongoId()
    .withMessage('Invalid assigned engineer ID'),
];

const updateIncidentValidator = [
  body('title')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Incident title cannot be empty')
    .isLength({ max: 160 })
    .withMessage('Title cannot exceed 160 characters'),
  body('description')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Incident description cannot be empty')
    .isLength({ max: 3000 })
    .withMessage('Description cannot exceed 3000 characters'),
  body('severity')
    .optional()
    .isIn(['critical', 'high', 'medium', 'low'])
    .withMessage('Severity must be critical, high, medium, or low'),
  body('status')
    .optional()
    .isIn(['open', 'investigating', 'resolved'])
    .withMessage('Status must be open, investigating, or resolved'),
  body('service').optional().isMongoId().withMessage('Invalid service ID'),
  body('assignedTo')
    .optional({ nullable: true, checkFalsy: true })
    .isMongoId()
    .withMessage('Invalid assigned engineer ID'),
];

const statusValidator = [
  body('status')
    .notEmpty()
    .withMessage('Status is required')
    .isIn(['open', 'investigating', 'resolved'])
    .withMessage('Status must be open, investigating, or resolved'),
];

const assignValidator = [
  body('assignedTo')
    .optional({ nullable: true, checkFalsy: true })
    .isMongoId()
    .withMessage('Invalid engineer ID'),
];

const commentValidator = [
  body('message')
    .trim()
    .notEmpty()
    .withMessage('Comment message cannot be empty')
    .isLength({ max: 2000 })
    .withMessage('Comment cannot exceed 2000 characters'),
];

module.exports = {
  createIncidentValidator,
  updateIncidentValidator,
  statusValidator,
  assignValidator,
  commentValidator,
};
