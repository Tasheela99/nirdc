const express = require('express');
const InvestorApplicationController = require('../controllers/InvestorApplicationController');
// const ProposalDeleteController = require('../controllers/ProposalDeleteController');
const router = express.Router();
const authorized = require('../middleware/AuthMiddleware.js');
const legacyRouteDisabled = require('../middleware/LegacyRouteDisabledMiddleware');

// Read-only GET routes remain active for historical v1 applications
router.get('/admin/get-all', authorized(['SUPER_ADMIN', 'ADMIN', 'DIRECTOR']), InvestorApplicationController.getAllInvestorApplications);
router.get('/get-by-id/:id', authorized(['USER', 'SUPER_ADMIN', 'ADMIN', 'DIRECTOR', 'REVIEWER']), InvestorApplicationController.getInvestorApplicationById);
router.get('/get-by-user/user', authorized(['USER']), InvestorApplicationController.getInvestorApplicationsByUser);
router.get('/count', authorized(['SUPER_ADMIN', 'ADMIN', 'DIRECTOR']), InvestorApplicationController.getInvestorApplicationsCount);
router.get('/status', authorized(['SUPER_ADMIN', 'ADMIN', 'DIRECTOR']), InvestorApplicationController.getApplicationsByStatus);
router.get('/comments/:id', authorized(['SUPER_ADMIN', 'ADMIN', 'DIRECTOR']), InvestorApplicationController.getComments);

// Legacy create / update / comment / delete routes disabled (use /api/v2/* instead)
router.post('/create', legacyRouteDisabled);
// router.post('/create', authorized(["USER"]), InvestorApplicationController.saveInvestorApplication);

router.put('/update-status/:id', legacyRouteDisabled);
// router.put('/update-status/:id', authorized(['SUPER_ADMIN', 'ADMIN', 'DIRECTOR']), InvestorApplicationController.updateApplicationStatus);

router.post('/add-comment/:id', legacyRouteDisabled);
// router.post('/add-comment/:id', authorized(['SUPER_ADMIN', 'ADMIN', 'DIRECTOR']), InvestorApplicationController.addComment);

router.delete('/admin/delete-proposal/:id', legacyRouteDisabled);
// router.delete('/admin/delete-proposal/:id', authorized(['SUPER_ADMIN', 'ADMIN']), ProposalDeleteController.adminDeleteProposal);

module.exports = router;
