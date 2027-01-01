const express = require('express');
const router = express.Router();
const InquiryController = require('../controllers/InquiryController');
const authorized = require('../middleware/AuthMiddleware');
const { inquiryLimiter } = require('../utils/RateLimiterUtil');

// Public inquiry submission (Rate limited to prevent abuse)
router.post('/', inquiryLimiter, InquiryController.createInquiry);

// Admin-only management
router.get('/', authorized(['SUPER_ADMIN', 'ADMIN', 'DIRECTOR']), InquiryController.getInquiries);
router.patch('/:id/status', authorized(['SUPER_ADMIN', 'ADMIN', 'DIRECTOR']), InquiryController.updateInquiryStatus);
router.delete('/:id', authorized(['SUPER_ADMIN', 'ADMIN', 'DIRECTOR']), InquiryController.deleteInquiry);

module.exports = router;
