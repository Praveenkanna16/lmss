const express = require('express');
const { param, body } = require('express-validator');
const {
  getNotifications,
  getNotification,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  deleteAllNotifications,
  createSystemNotification,
  getNotificationPreferences,
  updateNotificationPreferences
} = require('../controllers/notificationController');
const { authMiddleware, requireRole } = require('../middleware/authMiddleware');

const router = express.Router();

// Validation rules
const notificationIdValidation = [
  param('id')
    .isMongoId()
    .withMessage('Invalid notification ID')
];

const createSystemNotificationValidation = [
  body('title')
    .trim()
    .isLength({ min: 3, max: 200 })
    .withMessage('Title must be between 3 and 200 characters'),

  body('message')
    .isLength({ min: 10, max: 1000 })
    .withMessage('Message must be between 10 and 1000 characters'),

  body('recipients')
    .isArray({ min: 1 })
    .withMessage('Recipients must be a non-empty array'),

  body('recipients.*')
    .isMongoId()
    .withMessage('Each recipient must be a valid user ID'),

  body('type')
    .isIn([
      'class_reminder',
      'assignment_due',
      'grade_released',
      'payment_received',
      'payout_approved',
      'batch_joined',
      'achievement_earned',
      'system_announcement',
      'course_update',
      'live_class',
      'assessment_reminder',
      'payment_reminder',
      'welcome',
      'profile_update'
    ])
    .withMessage('Invalid notification type'),

  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'urgent'])
    .withMessage('Invalid priority')
];

// All notification routes require authentication
router.use(authMiddleware);

// Get notifications
router.get('/', getNotifications);
router.get('/preferences', getNotificationPreferences);

// Single notification
router.get('/:id', notificationIdValidation, getNotification);

// Mark as read
router.put('/:id/read', notificationIdValidation, markAsRead);
router.put('/mark-all-read', markAllAsRead);

// Delete notifications
router.delete('/:id', notificationIdValidation, deleteNotification);
router.delete('/', deleteAllNotifications);

// Update preferences
router.put('/preferences', updateNotificationPreferences);

// Admin routes
router.post('/system', requireRole('admin'), createSystemNotificationValidation, createSystemNotification);

module.exports = router;
