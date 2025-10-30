const express = require('express');
const { body } = require('express-validator');

const paymentController = require('../controllers/paymentController');
const {
  getAllPayments,
  createOrder,
  verifyPayment,
  getMyPayments,
  getTeacherPayments,
  requestPayout,
  getPaymentStats,
  processRefund,
  getPayment,
  updatePaymentStatus,
  retryPayment,
  getEMIPlans,
  enrollEMI
} = paymentController;

const { authMiddleware, requireRole } = require('../middleware/authMiddleware');

const router = express.Router();

// Validation rules
const createOrderValidation = [
  body('batchId')
    .isInt({ min: 1 })
    .withMessage('Invalid batch ID'),

  body('source')
    .optional()
    .isIn(['platform', 'teacher'])
    .withMessage('Source must be platform or teacher')
];

const payoutValidation = [
  body('amount')
    .isFloat({ min: 1000 })
    .withMessage('Minimum payout amount is ₹1000')
];

const refundValidation = [
  body('amount')
    .isFloat({ min: 1 })
    .withMessage('Refund amount must be positive'),

  body('reason')
    .trim()
    .isLength({ min: 10, max: 500 })
    .withMessage('Refund reason must be between 10 and 500 characters')
];

// All payment routes require authentication
router.use(authMiddleware);

// Admin: list all payments
router.get('/', requireRole('admin'), getAllPayments);

// Student payment routes
router.post('/create-order', requireRole('student'), createOrderValidation, createOrder);
router.get('/my-payments', requireRole('student'), getMyPayments);

// EMI routes
router.get('/emi-plans', getEMIPlans); // Any authenticated user can view EMI plans
router.post('/enroll-emi', requireRole('student'), enrollEMI);

// Teacher payment routes
router.get('/teacher-payments', requireRole('teacher'), getTeacherPayments);
router.post('/request-payout', requireRole('teacher'), payoutValidation, requestPayout);

// Payment verification (webhook)
router.post('/verify', verifyPayment);

// Admin payment routes
router.get('/stats', requireRole('admin'), getPaymentStats);
router.get('/:id', getPayment);
router.put('/:id/status', requireRole('admin'), updatePaymentStatus);
router.post('/:id/refund', requireRole('admin'), refundValidation, processRefund);
router.post('/:id/retry', requireRole('admin'), retryPayment);

module.exports = router;
