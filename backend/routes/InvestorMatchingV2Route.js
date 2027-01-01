const express = require('express');
const InvestorMatchingV2Controller = require('../controllers/InvestorMatchingV2Controller');
const router = express.Router();
const authorized = require('../middleware/AuthMiddleware.js');

const ADMIN_ROLES = ['SUPER_ADMIN', 'ADMIN', 'DIRECTOR'];

router.post('/create', authorized(['USER']), InvestorMatchingV2Controller.saveInvestorMatchingApplication);
router.get('/admin/get-all', authorized(ADMIN_ROLES), InvestorMatchingV2Controller.getAllInvestorMatchingApplications);
router.get('/get-by-id/:id', authorized(['USER', ...ADMIN_ROLES, 'REVIEWER']), InvestorMatchingV2Controller.getInvestorMatchingApplicationById);
router.get('/get-by-user/user', authorized(['USER']), InvestorMatchingV2Controller.getInvestorMatchingApplicationsByUser);
router.get('/count', authorized(ADMIN_ROLES), InvestorMatchingV2Controller.getInvestorMatchingApplicationsCount);
router.put('/update-status/:id', authorized(ADMIN_ROLES), InvestorMatchingV2Controller.updateApplicationStatus);
router.get('/status', authorized(ADMIN_ROLES), InvestorMatchingV2Controller.getApplicationsByStatus);
router.delete('/admin/delete/:id', authorized(ADMIN_ROLES), InvestorMatchingV2Controller.deleteInvestorMatchingApplication);

module.exports = router;

