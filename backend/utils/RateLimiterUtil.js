const rateLimit = require('express-rate-limit');

const createLimiter = (windowMs, max, message, label) => rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
        res.status(429).json({
            status: false,
            message,
            label: label || 'RATE_LIMITED'
        });
    }
});

const globalLimiter = createLimiter(
    15 * 60 * 1000,
    1000,
    'Too many requests from this IP, please try again after 15 minutes.',
    'RATE_LIMITED'
);

const authLimiter = createLimiter(
    15 * 60 * 1000,
    15,
    'Too many attempts, please try again after 15 minutes.',
    'AUTH_RATE_LIMITED'
);

const otpLimiter = createLimiter(
    10 * 60 * 1000,
    5,
    'Too many OTP attempts, please try again after 10 minutes.',
    'OTP_RATE_LIMITED'
);

const passwordResetLimiter = createLimiter(
    15 * 60 * 1000,
    5,
    'Too many password reset attempts, please try again after 15 minutes.',
    'PASSWORD_RESET_RATE_LIMITED'
);

const inquiryLimiter = createLimiter(
    15 * 60 * 1000,
    10,
    'Too many inquiry submissions from this IP, please try again after 15 minutes.',
    'INQUIRY_RATE_LIMITED'
);

const reviewerRegLimiter = createLimiter(
    15 * 60 * 1000,
    30,
    'Too many reviewer registration requests, please try again after 15 minutes.',
    'REVIEWER_REG_RATE_LIMITED'
);

const mcqSubmitLimiter = createLimiter(
    15 * 60 * 1000,
    20,
    'Too many MCQ assessment attempts, please try again after 15 minutes.',
    'MCQ_SUBMIT_RATE_LIMITED'
);

const downloadTrackLimiter = createLimiter(
    15 * 60 * 1000,
    60,
    'Too many download tracking requests, please try again after 15 minutes.',
    'DOWNLOAD_RATE_LIMITED'
);

module.exports = {
    globalLimiter,
    authLimiter,
    otpLimiter,
    passwordResetLimiter,
    inquiryLimiter,
    reviewerRegLimiter,
    mcqSubmitLimiter,
    downloadTrackLimiter
};
