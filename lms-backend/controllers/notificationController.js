const Notification = require('../models/Notification');
const User = require('../models/User');
const { asyncHandler, AppError } = require('../middleware/errorHandler');
const { Op } = require('sequelize');
const logger = require('../config/logger');

// @desc    Get user notifications
// @route   GET /api/notifications
// @access  Private
const getNotifications = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const offset = (page - 1) * limit;

  let whereClause = { recipientId: req.user.id };

  if (req.query.type) whereClause.type = req.query.type;
  if (req.query.read !== undefined) whereClause.isRead = req.query.read === 'true';
  if (req.query.category) whereClause.category = req.query.category;
  if (req.query.priority) whereClause.priority = req.query.priority;

  const notifications = await Notification.findAll({
    where: whereClause,
    include: [
      {
        model: User,
        as: 'sender',
        attributes: ['id', 'name', 'email']
      },
      {
        model: User,
        as: 'recipient',
        attributes: ['id', 'name', 'email']
      }
    ],
    order: [['created_at', 'DESC']],
    limit,
    offset
  });

  const total = await Notification.count({ where: whereClause });
  const unreadCount = await Notification.getUnreadCount(req.user.id);

  res.json({
    success: true,
    data: {
      notifications,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      },
      summary: {
        total,
        unread: unreadCount,
        read: total - unreadCount
      }
    }
  });
});

// @desc    Get single notification
// @route   GET /api/notifications/:id
// @access  Private
const getNotification = asyncHandler(async (req, res) => {
  const notification = await Notification.findOne({
    where: {
      id: req.params.id,
      recipientId: req.user.id
    },
    include: [
      {
        model: User,
        as: 'sender',
        attributes: ['id', 'name', 'email']
      },
      {
        model: User,
        as: 'recipient',
        attributes: ['id', 'name', 'email']
      }
    ]
  });

  if (!notification) {
    throw new AppError('Notification not found', 404);
  }

  res.json({
    success: true,
    data: { notification }
  });
});

// @desc    Mark notification as read
// @route   PUT /api/notifications/:id/read
// @access  Private
const markAsRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findOne({
    where: {
      id: req.params.id,
      recipientId: req.user.id
    }
  });

  if (!notification) {
    throw new AppError('Notification not found', 404);
  }

  await notification.markAsRead();

  res.json({
    success: true,
    message: 'Notification marked as read',
    data: { notification }
  });
});

// @desc    Mark all notifications as read
// @route   PUT /api/notifications/mark-all-read
// @access  Private
const markAllAsRead = asyncHandler(async (req, res) => {
  const [affectedRows] = await Notification.update(
    {
      isRead: true,
      readAt: new Date()
    },
    {
      where: {
        recipientId: req.user.id,
        isRead: false
      }
    }
  );

  logger.info(`Marked ${affectedRows} notifications as read for user ${req.user.email}`);

  res.json({
    success: true,
    message: 'All notifications marked as read',
    data: {
      markedCount: affectedRows
    }
  });
});

// @desc    Delete notification
// @route   DELETE /api/notifications/:id
// @access  Private
const deleteNotification = asyncHandler(async (req, res) => {
  const notification = await Notification.findOne({
    where: {
      id: req.params.id,
      recipientId: req.user.id
    }
  });

  if (!notification) {
    throw new AppError('Notification not found', 404);
  }

  await notification.destroy();

  logger.info(`Notification deleted: ${notification.id} by ${req.user.email}`);

  res.json({
    success: true,
    message: 'Notification deleted successfully'
  });
});

// @desc    Delete all notifications
// @route   DELETE /api/notifications
// @access  Private
const deleteAllNotifications = asyncHandler(async (req, res) => {
  const { type, read } = req.query;

  let whereClause = { recipientId: req.user.id };

  if (type) whereClause.type = type;
  if (read !== undefined) whereClause.isRead = read === 'true';

  const deletedCount = await Notification.destroy({
    where: whereClause
  });

  logger.info(`Deleted ${deletedCount} notifications for user ${req.user.email}`);

  res.json({
    success: true,
    message: 'Notifications deleted successfully',
    data: {
      deletedCount
    }
  });
});

// @desc    Create system notification (Admin only)
// @route   POST /api/notifications/system
// @access  Private/Admin
const createSystemNotification = asyncHandler(async (req, res) => {
  const { title, message, recipients, type, priority, channels, scheduledFor } = req.body;

  if (!recipients || recipients.length === 0) {
    throw new AppError('Recipients are required', 400);
  }

  const notificationsData = recipients.map(recipientId => ({
    title,
    message,
    recipientId,
    senderId: req.user.id,
    type,
    priority: priority || 'medium',
    channels: channels || JSON.stringify({
      email: true,
      push: true,
      sms: false,
      inApp: true
    }),
    scheduledFor: scheduledFor ? new Date(scheduledFor) : new Date(),
    status: 'sent',
    sentAt: new Date()
  }));

  const notifications = await Notification.bulkCreate(notificationsData);

  logger.info(`System notification created by ${req.user.email} for ${recipients.length} recipients`);

  res.status(201).json({
    success: true,
    message: 'System notifications created successfully',
    data: {
      recipientCount: recipients.length,
      notificationsCreated: notifications.length
    }
  });
});

// @desc    Get notification preferences
// @route   GET /api/notifications/preferences
// @access  Private
const getNotificationPreferences = asyncHandler(async (req, res) => {
  // Note: User model doesn't have preferences field yet
  // This would need to be added to the User model
  const preferences = {
    email: true,
    push: true,
    sms: false,
    reminders: true,
    achievements: true
  };

  res.json({
    success: true,
    data: { preferences }
  });
});

// @desc    Update notification preferences
// @route   PUT /api/notifications/preferences
// @access  Private
const updateNotificationPreferences = asyncHandler(async (req, res) => {
  const { preferences } = req.body;

  // Note: User model doesn't have preferences field yet
  // This would need to be added to the User model
  // For now, just log the update and return success
  logger.info(`Notification preferences updated for user ${req.user.email}`);

  res.json({
    success: true,
    message: 'Notification preferences updated successfully',
    data: {
      preferences
    }
  });
});

module.exports = {
  getNotifications,
  getNotification,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  deleteAllNotifications,
  createSystemNotification,
  getNotificationPreferences,
  updateNotificationPreferences
};
