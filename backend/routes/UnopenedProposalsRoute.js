const express = require('express');
const router = express.Router();
const { getUnopenedProposalsCount } = require('../controllers/UnopenedProposalsController');
const authorized = require('../middleware/AuthMiddleware');

// GET /api/v1/proposals/unopened-count (Restricted to staff/reviewers)
router.get('/unopened-count', authorized(['SUPER_ADMIN', 'ADMIN', 'DIRECTOR', 'REVIEWER']), getUnopenedProposalsCount);

module.exports = router;
