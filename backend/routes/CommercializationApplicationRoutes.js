const express = require('express');
const router = express.Router();
const CommercializationApplicationController = require('../controllers/CommercializationApplicationController');
const authorized = require('../middleware/AuthMiddleware.js');
const legacyRouteDisabled = require('../middleware/LegacyRouteDisabledMiddleware');

/**
 * Commercialization Application Routes (Legacy v1)
 * Read-only GET routes remain active for historical data;
 * all create / update / delete routes are disabled in favor of /api/v2/*.
 */

// User & Admin Read-Only Access Routes (GET)
router.get(
    '/get-by-user/user',
    authorized(['USER', 'SUPER_ADMIN', 'ADMIN', 'DIRECTOR']),
    CommercializationApplicationController.getCommercializationApplicationsByUser
);

router.get(
    '/get-by-id/:id',
    authorized(['USER', 'SUPER_ADMIN', 'ADMIN', 'DIRECTOR']),
    CommercializationApplicationController.getCommercializationApplicationById
);

router.get(
    '/admin/get-all',
    authorized(['SUPER_ADMIN', 'ADMIN', 'DIRECTOR']),
    CommercializationApplicationController.getAllCommercializationApplications
);

router.get(
    '/count',
    authorized(['SUPER_ADMIN', 'ADMIN', 'DIRECTOR']),
    CommercializationApplicationController.getCommercializationApplicationsCount
);

router.get(
    '/status',
    authorized(['SUPER_ADMIN', 'ADMIN', 'DIRECTOR']),
    CommercializationApplicationController.getApplicationsByStatus
);

// Legacy Write Routes Disabled (POST / PUT / DELETE -> 410 Gone)
router.post('/create', legacyRouteDisabled);
// router.post(
//     '/create',
//     authorized(['USER', 'SUPER_ADMIN', 'ADMIN']),
//     CommercializationApplicationController.saveCommercializationApplication
// );

router.put('/update/:id', legacyRouteDisabled);
// router.put(
//     '/update/:id',
//     authorized(['USER', 'SUPER_ADMIN', 'ADMIN']),
//     CommercializationApplicationController.updateCommercializationApplication
// );

router.delete('/delete/:id', legacyRouteDisabled);
// router.delete(
//     '/delete/:id',
//     authorized(['USER', 'SUPER_ADMIN', 'ADMIN']),
//     CommercializationApplicationController.deleteCommercializationApplication
// );

router.put('/update-status/:id', legacyRouteDisabled);
// router.put(
//     '/update-status/:id',
//     authorized(['SUPER_ADMIN', 'ADMIN', 'DIRECTOR']),
//     CommercializationApplicationController.updateApplicationStatus
// );

router.delete('/admin/delete-proposal/:id', legacyRouteDisabled);
// router.delete(
//     '/admin/delete-proposal/:id',
//     authorized(['SUPER_ADMIN', 'ADMIN']),
//     CommercializationApplicationController.deleteCommercializationApplication
// );

module.exports = router;
