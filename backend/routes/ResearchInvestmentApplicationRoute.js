const express = require('express');
const ResearchInvestmentApplicationController = require('../controllers/ResearchInvestmentApplicationController');
// const ProposalDeleteController = require('../controllers/ProposalDeleteController');
const router = express.Router();
const authorized = require('../middleware/AuthMiddleware.js');
const legacyRouteDisabled = require('../middleware/LegacyRouteDisabledMiddleware');

// Read-only GET routes remain active for historical v1 applications
router.get('/admin/get-all', authorized(['SUPER_ADMIN', 'ADMIN', 'DIRECTOR']), ResearchInvestmentApplicationController.getAllResearchApplications);
router.get('/get-by-id/:id', authorized(['USER', 'SUPER_ADMIN', 'ADMIN', 'DIRECTOR', 'REVIEWER']), ResearchInvestmentApplicationController.getResearchApplicationById);
router.get('/get-by-user/user', authorized(['USER']), ResearchInvestmentApplicationController.getResearchApplicationsByUser);
router.get('/count', authorized(['SUPER_ADMIN', 'ADMIN', 'DIRECTOR']), ResearchInvestmentApplicationController.getResearchInvestmentApplicationsCount);
router.get('/status', authorized(['SUPER_ADMIN', 'ADMIN', 'DIRECTOR']), ResearchInvestmentApplicationController.getApplicationsByStatus);
router.get('/comments/:id', authorized(['SUPER_ADMIN', 'ADMIN', 'DIRECTOR']), ResearchInvestmentApplicationController.getComments);

// Legacy create / update / comment / delete routes disabled (use /api/v2/* instead)
router.post('/create', legacyRouteDisabled);
// router.post('/create', authorized(["USER"]), ResearchInvestmentApplicationController.saveResearchApplication);

router.put('/update-status/:id', legacyRouteDisabled);
// router.put('/update-status/:id', authorized(['SUPER_ADMIN', 'ADMIN', 'DIRECTOR']), ResearchInvestmentApplicationController.updateApplicationStatus);

router.post('/add-comment/:id', legacyRouteDisabled);
// router.post('/add-comment/:id', authorized(['SUPER_ADMIN', 'ADMIN', 'DIRECTOR']), ResearchInvestmentApplicationController.addComment);

router.delete('/admin/delete-proposal/:id', legacyRouteDisabled);
// router.delete('/admin/delete-proposal/:id', authorized(['SUPER_ADMIN', 'ADMIN']), ProposalDeleteController.adminDeleteProposal);

module.exports = router;
