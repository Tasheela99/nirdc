const express = require('express');
const RndApplicationV2Controller = require('../controllers/RndApplicationV2Controller');
const router = express.Router();
const authorized = require('../middleware/AuthMiddleware.js');

const ADMIN_ROLES = ['SUPER_ADMIN', 'ADMIN', 'DIRECTOR'];

router.post('/create', authorized(['USER']), RndApplicationV2Controller.saveRndApplication);
router.get('/admin/get-all', authorized(ADMIN_ROLES), RndApplicationV2Controller.getAllRndApplications);
router.get('/get-by-id/:id', authorized(['USER', ...ADMIN_ROLES, 'REVIEWER']), RndApplicationV2Controller.getRndApplicationById);
router.get('/get-by-user/user', authorized(['USER']), RndApplicationV2Controller.getRndApplicationsByUser);
router.get('/count', authorized(ADMIN_ROLES), RndApplicationV2Controller.getRndApplicationsCount);
router.put('/update-status/:id', authorized(ADMIN_ROLES), RndApplicationV2Controller.updateApplicationStatus);
router.get('/status', authorized(ADMIN_ROLES), RndApplicationV2Controller.getApplicationsByStatus);
router.delete('/admin/delete/:id', authorized(ADMIN_ROLES), RndApplicationV2Controller.deleteRndApplication);

module.exports = router;

