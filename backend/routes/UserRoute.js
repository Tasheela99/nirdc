const express = require('express');
const UserController = require('../controllers/UserController');
const router = express.Router();
const authorized = require('../middleware/AuthMiddleware.js');
const { authLimiter, otpLimiter, passwordResetLimiter } = require('../utils/RateLimiterUtil');

router.post('/sign-up', authLimiter, UserController.signUp);
router.post('/sign-in', authLimiter, UserController.signIn);
router.post('/sign-out', UserController.signOut);
router.get('/me', authorized(), UserController.getCurrentUser);
router.post('/forgot-password', passwordResetLimiter, UserController.forgotPassword);
router.post('/reset-password', passwordResetLimiter, UserController.resetPassword);
router.post('/verify-email', otpLimiter, UserController.verifyEmailWithOtp);
router.post('/resend-otp', otpLimiter, UserController.resendOTP);


router.post('/admin/create-director', authorized(['SUPER_ADMIN', 'ADMIN']), UserController.createDirector);
router.get('/admin/get-all-directors', authorized(['SUPER_ADMIN', 'ADMIN']), UserController.getAllDirectors);


router.put('/admin/update-user/:id', authorized(['SUPER_ADMIN', 'ADMIN']), UserController.updateUser);
router.put('/admin/update-user-role/:id', authorized(['SUPER_ADMIN']), UserController.updateUserRole);
router.get('/admin/get-all-users', authorized(['SUPER_ADMIN', 'ADMIN', 'DIRECTOR']), UserController.getAllUsers);
router.delete('/admin/delete-user', authorized(['SUPER_ADMIN', 'ADMIN']), UserController.deleteUser);


const ReviewerController = require('../controllers/ReviewerController');

router.get('/user/proposals/:userId', authorized(['USER', 'SUPER_ADMIN', 'ADMIN', 'DIRECTOR']), UserController.getAllUserProposals);
router.post('/user/proposals/:userId/delete', authorized(['USER']), UserController.deleteUserProposal);
router.post('/user/change-password', authorized(['USER', 'ADMIN', 'DIRECTOR', 'SUPER_ADMIN']), UserController.changePassword);

router.post('/register-reviewer', authLimiter, ReviewerController.registerReviewer);
// Reviewer specific routes
router.get('/admin/reviewers/all', authorized(['SUPER_ADMIN', 'ADMIN', 'DIRECTOR']), ReviewerController.getAllReviewers);
router.get('/admin/reviewers/pending', authorized(['SUPER_ADMIN', 'ADMIN', 'DIRECTOR']), ReviewerController.getPendingReviewers);
router.get('/admin/reviewers/approved', authorized(['SUPER_ADMIN', 'ADMIN', 'DIRECTOR']), ReviewerController.getApprovedReviewers);
router.put('/admin/reviewers/:id/approve', authorized(['SUPER_ADMIN', 'ADMIN', 'DIRECTOR']), ReviewerController.approveReviewer);
router.put('/admin/reviewers/:id/reject', authorized(['SUPER_ADMIN', 'ADMIN', 'DIRECTOR']), ReviewerController.rejectReviewer);


module.exports = router;