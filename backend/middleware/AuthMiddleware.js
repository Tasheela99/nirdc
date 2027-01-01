const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const UserSchema = require('../schemas/UserSchema');
const { getAuthTokenFromCookies } = require('../utils/AuthCookieUtil');

function authorized(allowedRoles = []) {
    return async (req, res, next) => {
        // Primary: HttpOnly cookie; Fallback: Authorization Bearer header (for non-browser clients/tests)
        let token = getAuthTokenFromCookies(req);

        if (!token) {
            const authorizedHeader = req.headers.authorization;
            if (authorizedHeader) {
                if (!authorizedHeader.startsWith('Bearer ')) {
                    return res.status(401).json({
                        status: false,
                        label: 'INVALID_TOKEN',
                        message: 'Invalid token format.'
                    });
                }
                token = authorizedHeader.slice(7).trim();
            }
        }

        if (!token) {
            return res.status(401).json({
                status: false,
                label: 'NO_TOKEN',
                message: 'No token provided. Please sign in.'
            });
        }

        try {
            const secretKey = process.env.SECRET_KEY;
            if (!secretKey) {
                return res.status(500).json({
                    status: false,
                    label: 'CONFIG_ERROR',
                    message: 'Authentication configuration error.'
                });
            }

            const decodedData = jwt.verify(token, secretKey, { algorithms: ['HS256'] });

            if (mongoose.connection.readyState === 1 || process.env.FORCE_AUTH_DB_CHECK === 'true') {
                const user = await UserSchema.findById(decodedData.id).select('activeState passwordChangedAt tokenVersion');
                if (!user || user.activeState === false) {
                    return res.status(401).json({
                        status: false,
                        label: 'INVALID_TOKEN',
                        message: 'Session expired. Please sign in again.'
                    });
                }

                if (decodedData.tokenVersion !== undefined && decodedData.tokenVersion !== (user.tokenVersion || 0)) {
                    return res.status(401).json({
                        status: false,
                        label: 'INVALID_TOKEN',
                        message: 'Session expired. Please sign in again.'
                    });
                }

                if (
                    decodedData.tokenVersion === undefined &&
                    user.passwordChangedAt &&
                    typeof decodedData.iat === 'number' &&
                    decodedData.iat * 1000 < new Date(user.passwordChangedAt).getTime()
                ) {
                    return res.status(401).json({
                        status: false,
                        label: 'INVALID_TOKEN',
                        message: 'Session expired. Please sign in again.'
                    });
                }
            }

            // Check if user role is in the allowed roles
            if (allowedRoles.length && !allowedRoles.includes(decodedData.role)) {
                return res.status(403).json({
                    status: false,
                    label: 'FORBIDDEN',
                    message: 'You do not have permission to access this resource.'
                });
            }

            // Attach user data to the request object
            req.user = decodedData;
            next();
        } catch (error) {
            return res.status(401).json({
                status: false,
                label: 'INVALID_TOKEN',
                message: 'Session expired. Please sign in again.'
            });
        }
    };
}

module.exports = authorized;
