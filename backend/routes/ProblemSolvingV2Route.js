const express = require('express');
const ProblemSolvingV2Controller = require('../controllers/ProblemSolvingV2Controller');
const router = express.Router();
const authorized = require('../middleware/AuthMiddleware.js');

const ADMIN_ROLES = ['SUPER_ADMIN', 'ADMIN', 'DIRECTOR'];

router.post('/create', authorized(['USER']), ProblemSolvingV2Controller.saveProblemSolvingApplication);
router.get('/admin/get-all', authorized(ADMIN_ROLES), ProblemSolvingV2Controller.getAllProblemSolvingApplications);
router.get('/get-by-id/:id', authorized(['USER', ...ADMIN_ROLES, 'REVIEWER']), ProblemSolvingV2Controller.getProblemSolvingApplicationById);
router.get('/get-by-user/user', authorized(['USER']), ProblemSolvingV2Controller.getProblemSolvingApplicationsByUser);
router.get('/count', authorized(ADMIN_ROLES), ProblemSolvingV2Controller.getProblemSolvingApplicationsCount);
router.put('/update-status/:id', authorized(ADMIN_ROLES), ProblemSolvingV2Controller.updateApplicationStatus);
router.get('/status', authorized(ADMIN_ROLES), ProblemSolvingV2Controller.getApplicationsByStatus);
router.delete('/admin/delete/:id', authorized(ADMIN_ROLES), ProblemSolvingV2Controller.deleteProblemSolvingApplication);

module.exports = router;
