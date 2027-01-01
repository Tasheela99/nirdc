const express = require('express');
const ResearchCommercializationApplicationV2Controller = require('../controllers/ResearchCommercializationApplicationV2Controller');
const router = express.Router();
const authorized = require('../middleware/AuthMiddleware.js');

const ADMIN_ROLES = ['SUPER_ADMIN', 'ADMIN', 'DIRECTOR'];

router.post('/create', authorized(['USER']), ResearchCommercializationApplicationV2Controller.saveResearchCommercializationApplication);
router.get('/admin/get-all', authorized(ADMIN_ROLES), ResearchCommercializationApplicationV2Controller.getAllResearchCommercializationApplications);
router.get('/get-by-id/:id', authorized(['USER', ...ADMIN_ROLES, 'REVIEWER']), ResearchCommercializationApplicationV2Controller.getResearchCommercializationApplicationById);
router.get('/get-by-user/user', authorized(['USER']), ResearchCommercializationApplicationV2Controller.getResearchCommercializationApplicationsByUser);
router.get('/count', authorized(ADMIN_ROLES), ResearchCommercializationApplicationV2Controller.getResearchCommercializationApplicationsCount);
router.put('/update-status/:id', authorized(ADMIN_ROLES), ResearchCommercializationApplicationV2Controller.updateApplicationStatus);
router.get('/status', authorized(ADMIN_ROLES), ResearchCommercializationApplicationV2Controller.getApplicationsByStatus);
router.delete('/admin/delete/:id', authorized(ADMIN_ROLES), ResearchCommercializationApplicationV2Controller.deleteResearchCommercializationApplication);

module.exports = router;
