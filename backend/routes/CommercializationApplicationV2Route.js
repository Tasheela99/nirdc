const express = require('express');
const CommercializationApplicationV2Controller = require('../controllers/CommercializationApplicationV2Controller');
const router = express.Router();
const authorized = require('../middleware/AuthMiddleware.js');

const ADMIN_ROLES = ['SUPER_ADMIN', 'ADMIN', 'DIRECTOR'];

router.get('/guidelines-status', authorized(['USER', ...ADMIN_ROLES]), CommercializationApplicationV2Controller.getGuidelinesStatus);
router.patch('/guidelines-status', authorized(['USER', ...ADMIN_ROLES]), CommercializationApplicationV2Controller.updateGuidelinesStatus);
router.post('/create', authorized(['USER']), CommercializationApplicationV2Controller.saveCommercializationApplication);
router.get('/admin/get-all', authorized(ADMIN_ROLES), CommercializationApplicationV2Controller.getAllCommercializationApplications);
router.get('/get-by-id/:id', authorized(['USER', ...ADMIN_ROLES, 'REVIEWER']), CommercializationApplicationV2Controller.getCommercializationApplicationById);
router.get('/get-by-user/user', authorized(['USER']), CommercializationApplicationV2Controller.getCommercializationApplicationsByUser);
router.get('/count', authorized(ADMIN_ROLES), CommercializationApplicationV2Controller.getCommercializationApplicationsCount);
router.put('/update-status/:id', authorized(ADMIN_ROLES), CommercializationApplicationV2Controller.updateApplicationStatus);
router.get('/status', authorized(ADMIN_ROLES), CommercializationApplicationV2Controller.getApplicationsByStatus);
router.delete('/admin/delete/:id', authorized(ADMIN_ROLES), CommercializationApplicationV2Controller.deleteCommercializationApplication);

module.exports = router;

