const validator = require('validator');
const UserSchema = require('../schemas/UserSchema');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { sendPasswordResetEmail, sendPasswordResetConfirmationEmail, sendOTPEmail, sendDirectorWelcomeEmail } = require('../utils/EmailUtil');
const { generateAlphanumericOtp } = require('../utils/OtpGeneraterUtil');
const USER_ENUMS = require('../schemas/enums/UserEnums');
const InvestorApplicationSchema = require("../schemas/InvestorApplicationSchema");
const ResearchInvestmentApplicationSchema = require("../schemas/ResearchInvestmentApplicationSchema");
const ResearchProposalApplicationSchema = require("../schemas/ResearchProposalApplicationSchema");
const CommercializationApplicationSchema = require("../schemas/CommercializationApplicationSchema");
const InvestorMatchingV2Schema = require("../schemas/InvestorMatchingV2Schema");
const RndApplicationV2Schema = require("../schemas/RndApplicationV2Schema");
const NewsSchema = require("../schemas/NewsSchema");
const { deleteFileFromAws, extractFileNameFromUrl } = require('../utils/FileUploadAwsUtil');
const { setAuthCookie, clearAuthCookie } = require('../utils/AuthCookieUtil');
const { validatePasswordStrength, PASSWORD_REQUIREMENTS_MESSAGE } = require('../utils/PasswordUtil');
const mongoose = require('mongoose');
const { startSession } = require('mongoose');

const DUMMY_TIMING_HASH = bcrypt.hashSync(crypto.randomBytes(32).toString('hex'), 10);
const OTP_MAX_ATTEMPTS = 5;
const OTP_LOCKOUT_MS = 15 * 60 * 1000;

const initializeAdmin = async () => {
    try {
        const adminFirstName = process.env.ADMIN_USER_FIRST_NAME;
        const adminLastName = process.env.ADMIN_USER_LAST_NAME;
        const adminEmail = process.env.ADMIN_USER_EMAIL;
        const adminPassword = process.env.ADMIN_USER_PASSWORD;
        const adminMobile = process.env.ADMIN_USER_MOBILE;

        const existingAdmin = await UserSchema.findOne({ email: adminEmail });
        if (existingAdmin) {
            return;
        }
        const hashedPassword = await bcrypt.hash(adminPassword, 10);
        const adminUser = new UserSchema({
            firstName: adminFirstName,
            lastName: adminLastName,
            designation: "Super Admin",
            institution: "Research And Development",
            mobile: adminMobile,
            email: adminEmail,
            country: "Sri Lanka",
            userName: adminFirstName + " " + adminLastName,
            password: hashedPassword,
            confirmPassword: hashedPassword,
            avatar: "",
            activeState: true,
            isVerified: true,
            passwordResetToken: null,
            passwordResetTokenExpires: null,
            role: USER_ENUMS.ROLES.SUPER_ADMIN,
            otp: null,
            otpExpiry: null,
            isPhoneVerified: true,
            isEmailVerified: true
        });
        await adminUser.save();
    } catch (error) {
        throw error;
    }
}

const signIn = async (req, res) => {
    try {
        const { email: rawEmail, password } = req.body || {};
        if (typeof rawEmail !== 'string' || !rawEmail.trim() || typeof password !== 'string' || !password) {
            return res.status(400).json({
                label: 'INVALID_INPUT',
                status: false,
                message: 'Email and password are required.'
            });
        }

        const normalizedEmail = rawEmail.trim().toLowerCase();
        const selectedUser = await UserSchema.findOne({ email: normalizedEmail });
        const isPasswordValid = await bcrypt.compare(
            password,
            selectedUser?.password || DUMMY_TIMING_HASH
        );

        if (
            !selectedUser ||
            !isPasswordValid ||
            selectedUser.activeState === false ||
            !selectedUser.isVerified
        ) {
            return res.status(401).json({
                label: 'INVALID_CREDENTIALS',
                status: false,
                message: 'Invalid email or password.'
            });
        }

        if (selectedUser.role === USER_ENUMS.ROLES.REVIEWER && selectedUser.reviewerStatus !== 'APPROVED') {
            return res.status(403).json({
                label: 'REVIEWER_PENDING',
                status: false,
                message: 'Your reviewer account is pending admin approval.'
            });
        }

        selectedUser.lastLoginTime = new Date().toISOString();
        await selectedUser.save();

        const email = selectedUser.email;
        const role = selectedUser.role;
        const id = selectedUser._id;
        const userName = selectedUser.userName;
        const tokenVersion = selectedUser.tokenVersion || 0;

        const mustChangePassword = selectedUser.mustChangePassword || false;
        const token = jwt.sign(
            { email, role, id, userName, tokenVersion },
            process.env.SECRET_KEY,
            { algorithm: 'HS256', expiresIn: 3600 }
        );
        setAuthCookie(req, res, token);

        return res.status(200).json({
            status: true,
            message: "Login successful.",
            user: { id, email, role, userName },
            mustChangePassword
        });

    } catch (error) {
        return res.status(500).json({ status: false, label: 'SERVER_ERROR', message: 'Something went wrong. Please try again later.' });
    }
}

const signUp = async (req, res) => {
    const validationErrors = [];

    try {
        const {
            firstName,
            lastName,
            designation,
            institution,
            mobile,
            email,
            country,
            password,
            confirmPassword
        } = req.body;

        // Validation checks with detailed error collection
        if (!firstName?.trim()) validationErrors.push('First name is required');
        if (!lastName?.trim()) validationErrors.push('Last name is required');
        if (!designation?.trim()) validationErrors.push('Designation is required');
        if (!institution?.trim()) validationErrors.push('Institution is required');
        if (!email?.trim()) validationErrors.push('Email is required');
        if (!country?.trim()) validationErrors.push('Country is required');

        // Email validation
        if (email && !validator.isEmail(email)) {
            validationErrors.push('Invalid email format');
        }

        // Password validation
        if (!password) {
            validationErrors.push('Password is required');
        } else {
            if (!validatePasswordStrength(password)) {
                validationErrors.push(PASSWORD_REQUIREMENTS_MESSAGE);
            }
            if (password !== confirmPassword) {
                validationErrors.push('Passwords do not match');
            }
        }

        // If any validation errors, return them
        if (validationErrors.length > 0) {
            return res.status(400).json({
                status: false,
                errors: validationErrors
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        // Check for existing user
        const existingUserByEmail = await UserSchema.findOne({ email: normalizedEmail });
        if (existingUserByEmail) {
            return res.status(400).json({
                label: "USER_EMAIL_EXISTS",
                status: false,
                message: "User with this email already exists"
            });
        }

        const existingUserByPhone = await UserSchema.findOne({ mobile });
        if (existingUserByPhone) {
            return res.status(400).json({
                label: "USER_PHONE_EXISTS",
                status: false,
                message: "User with this phone number already exists",
            });
        }

        // Password hashing
        const hashedPassword = await bcrypt.hash(password, 10);


        // OTP generation (email only)
        const emailOtp = generateAlphanumericOtp();
        const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);

        // Create new user (no phone verification fields)
        const newUser = new UserSchema({
            firstName,
            lastName,
            designation,
            institution,
            mobile,
            email: normalizedEmail,
            country,
            userName: `${firstName} ${lastName}`,
            password: hashedPassword,
            confirmPassword: hashedPassword,
            avatar: "",
            activeState: false,
            isVerified: false,
            passwordResetToken: null,
            passwordResetTokenExpires: null,
            role: USER_ENUMS.ROLES.USER,
            emailOtp,
            emailOtpExpiry: otpExpiry,
            isEmailVerified: false
        });

        await newUser.save();

        // Send OTP (email only)
        await sendOTPEmail(newUser, emailOtp);

        return res.status(201).json({
            status: true,
            message: 'User created successfully. Please verify your account with the OTP sent to your email.'
        });

    } catch (error) {
        return res.status(500).json({
            status: false,
            message: 'Server error, please try again later.',
            errorDetails: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

const verifyEmailWithOtp = async (req, res) => {
    try {
        const { email, emailOtp } = req.body;
        if (!email || typeof email !== 'string' || !emailOtp || typeof emailOtp !== 'string') {
            return res.status(400).json({ status: false, message: 'Email and OTP are required.' });
        }

        const user = await UserSchema.findOne({ email: email.trim().toLowerCase() });
        if (!user) {
            return res.status(400).json({ status: false, message: 'Invalid or expired OTP.' });
        }

        if (user.emailOtpLockedUntil && new Date(user.emailOtpLockedUntil) > new Date()) {
            return res.status(429).json({
                status: false,
                message: 'Too many failed OTP attempts. Please request a new OTP later.'
            });
        }

        if (!user.emailOtp || !user.emailOtpExpiry || new Date(user.emailOtpExpiry) < new Date()) {
            return res.status(400).json({ status: false, message: 'Invalid or expired OTP.' });
        }

        // Constant-time comparison to prevent timing attacks
        const otpBuffer = Buffer.from(emailOtp.trim());
        const storedOtpBuffer = Buffer.from(user.emailOtp.trim());
        if (otpBuffer.length !== storedOtpBuffer.length || !crypto.timingSafeEqual(otpBuffer, storedOtpBuffer)) {
            user.emailOtpAttempts = (user.emailOtpAttempts || 0) + 1;
            if (user.emailOtpAttempts >= OTP_MAX_ATTEMPTS) {
                user.emailOtp = null;
                user.emailOtpExpiry = null;
                user.emailOtpLockedUntil = new Date(Date.now() + OTP_LOCKOUT_MS);
                await user.save();
                return res.status(429).json({
                    status: false,
                    message: 'Too many failed OTP attempts. Please request a new OTP later.'
                });
            }
            await user.save();
            return res.status(400).json({ status: false, message: 'Invalid or expired OTP.' });
        }

        user.isEmailVerified = true;
        user.activeState = true;
        user.isVerified = true;

        // Reset OTP, expiry, and lockout state
        user.emailOtp = null;
        user.emailOtpExpiry = null;
        user.emailOtpAttempts = 0;
        user.emailOtpLockedUntil = null;

        await user.save();

        return res.status(200).json({
            status: true,
            message: 'Email verified successfully',
        });
    } catch (error) {

        return res.status(500).json({ status: false, message: 'Server error, please try again later' });
    }
};

const resendOTP = async (req, res) => {
    try {
        if (!req.body.email || typeof req.body.email !== 'string' || !validator.isEmail(req.body.email.trim())) {
            return res.status(400).json({ status: false, message: 'Valid email is required.' });
        }
        const email = req.body.email.trim().toLowerCase();

        const user = await UserSchema.findOne({ email });
        if (user && !user.isVerified) {
            const emailOtp = generateAlphanumericOtp();
            const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);

            user.emailOtp = emailOtp;
            user.emailOtpExpiry = otpExpiry;
            user.emailOtpAttempts = 0;
            user.emailOtpLockedUntil = null;
            await user.save();

            await sendOTPEmail(user, emailOtp);
        }

        return res.status(200).json({
            status: true,
            message: 'If an unverified account with that email exists, a new OTP has been sent.'
        });

    } catch (error) {

        return res.status(500).json({ status: false, message: 'Server error, please try again later' });
    }
};

const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email || typeof email !== 'string' || !validator.isEmail(email.trim())) {
            return res.status(400).json({
                status: false,
                label: 'INVALID_EMAIL',
                message: 'Please provide a valid email address.'
            });
        }
        const user = await UserSchema.findOne({ email: email.trim().toLowerCase() });
        if (user) {
            const resetToken = crypto.randomBytes(32).toString('hex');
            const passwordResetToken = crypto
                .createHash('sha256')
                .update(resetToken)
                .digest('hex');
            user.passwordResetToken = passwordResetToken;
            user.passwordResetTokenExpires = new Date(Date.now() + 60 * 60 * 1000);
            await user.save();

            await sendPasswordResetEmail(user, resetToken);
        }

        return res.status(200).json({
            status: true,
            message: 'If an account with that email exists, a password reset link has been sent.'
        });

    } catch (error) {

        return res.status(500).json({
            status: false,
            label: 'SERVER_ERROR',
            message: 'Something went wrong. Please try again later.'
        });
    }
};

const resetPassword = async (req, res) => {
    try {
        const { token, newPassword } = req.body;
        if (!token || typeof token !== 'string' || !newPassword || typeof newPassword !== 'string') {
            return res.status(400).json({
                status: false,
                label: 'INVALID_INPUT',
                message: 'Reset token and new password are required.'
            });
        }

        // Enforce password complexity on password reset
        if (!validatePasswordStrength(newPassword)) {
            return res.status(400).json({
                status: false,
                label: 'WEAK_PASSWORD',
                message: PASSWORD_REQUIREMENTS_MESSAGE
            });
        }

        const passwordResetToken = crypto
            .createHash('sha256')
            .update(token)
            .digest('hex');
        const user = await UserSchema.findOne({
            passwordResetToken,
            passwordResetTokenExpires: { $gt: Date.now() }
        });
        if (!user) {
            return res.status(400).json({
                status: false,
                label: 'INVALID_TOKEN',
                message: 'Reset link is invalid or has expired. Please request a new one.'
            });
        }
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        user.password = hashedPassword;
        user.confirmPassword = hashedPassword;
        user.passwordResetToken = null;
        user.passwordResetTokenExpires = null;
        user.passwordChangedAt = new Date();
        user.tokenVersion = (user.tokenVersion || 0) + 1;
        await user.save();

        await sendPasswordResetConfirmationEmail(user);

        return res.status(200).json({
            status: true,
            message: 'Password has been reset successfully.'
        });
    } catch (error) {

        return res.status(500).json({
            status: false,
            label: 'SERVER_ERROR',
            message: 'Something went wrong. Please try again later.'
        });
    }
};

const createDirector = async (req, res) => {
    try {
        const {
            firstName,
            lastName,
            designation,
            institution,
            mobile,
            email,
            country,
        } = req.body;

        const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : email;
        const existingUser = await UserSchema.findOne({ email: normalizedEmail });
        if (existingUser) {
            return res.status(400).json({ status: false, message: "User with this email already exists." });
        }
        if (!mobile || !/^\+\d{1,3}\d{9,12}$/.test(mobile)) {
            return res.status(400).json({
                status: false,
                message: 'A valid mobile number with a country code is required (e.g., +94701234567).'
            });
        }

        // Auto-generate temporary password
        const tempPassword = crypto.randomBytes(6).toString('hex'); // 12 char hex string
        const hashedPassword = await bcrypt.hash(tempPassword, 10);

        const tempDirectorUser = new UserSchema({
            firstName,
            lastName,
            designation,
            institution,
            mobile,
            email: normalizedEmail,
            country,
            userName: firstName + " " + lastName,
            password: hashedPassword,
            confirmPassword: hashedPassword,
            avatar: "",
            activeState: true,
            isVerified: true,
            passwordResetToken: null,
            passwordResetTokenExpires: null,
            role: USER_ENUMS.ROLES.DIRECTOR,
            emailOtp: null,
            mobileOtp: null,
            emailOtpExpiry: null,
            mobileOtpExpiry: null,
            isPhoneVerified: true,
            isEmailVerified: true,
            mustChangePassword: true
        });

        await tempDirectorUser.save();

        // Send welcome email with temp password
        try {
            await sendDirectorWelcomeEmail(tempDirectorUser, tempPassword);
        } catch (emailErr) {
            console.error('Failed to send director welcome email:', emailErr);
            // Director still created, just email failed
        }

        return res.status(201).json({
            status: true,
            message: 'Director Created Successfully. A welcome email with login credentials has been sent.'
        });
    } catch (error) {
        return res.status(500).json({ status: false, message: 'Server error, please try again later.' });
    }
}

const getAllDirectors = async (req, res) => {
    try {
        const directors = await UserSchema.find({ role: USER_ENUMS.ROLES.DIRECTOR })
            .select('_id firstName lastName designation institution mobile email country userName avatar activeState role');

        // Returning 200 with an empty array if none found

        return res.status(200).json({
            status: true,
            message: 'DIRECTORS RETRIEVED SUCCESSFULLY.',
            data: directors,
        });
    } catch (error) {

        return res.status(500).json({
            status: false,
            message: 'SERVER ERROR.PLEASE TRY AGAIN LATER.',
        });
    }
};

const updateUser = async (req, res) => {
    const userId = req.params.id;
    const updates = req.body || {};

    if (!mongoose.isValidObjectId(userId)) {
        return res.status(400).json({ status: false, message: 'Invalid user ID format.' });
    }

    try {
        const user = await UserSchema.findOne({ _id: userId });
        if (!user) {
            return res.status(404).json({ status: false, message: 'User not found' });
        }

        // Privilege escalation prevention:
        // - only SUPER_ADMIN can modify a SUPER_ADMIN account
        // - ADMIN cannot modify SUPER_ADMIN or other ADMIN accounts
        if (user.role === 'SUPER_ADMIN' && req.user.role !== 'SUPER_ADMIN') {
            return res.status(403).json({ status: false, message: 'PERMISSION DENIED: Only SUPER_ADMIN can modify a SUPER_ADMIN user.' });
        }
        if (req.user.role === 'ADMIN' && user.role === 'ADMIN' && String(user._id) !== String(req.user.id)) {
            return res.status(403).json({ status: false, message: 'PERMISSION DENIED: ADMIN cannot modify another ADMIN user.' });
        }

        // Mass assignment protection: whitelist safe update fields
        const safeUpdates = {};
        const allowedFields = ['firstName', 'lastName', 'designation', 'institution', 'country', 'avatar', 'activeState'];
        for (const field of allowedFields) {
            if (updates[field] !== undefined) {
                safeUpdates[field] = updates[field];
            }
        }

        let passwordUpdated = false;
        if (updates.password) {
            if (!validatePasswordStrength(updates.password)) {
                return res.status(400).json({
                    status: false,
                    message: PASSWORD_REQUIREMENTS_MESSAGE
                });
            }
            if (updates.password !== updates.confirmPassword) {
                return res.status(400).json({ status: false, message: "Passwords do not match." });
            }
            safeUpdates.password = await bcrypt.hash(updates.password, 10);
            safeUpdates.confirmPassword = safeUpdates.password;
            safeUpdates.passwordChangedAt = new Date();
            passwordUpdated = true;
        }

        if (updates.email !== undefined) {
            if (typeof updates.email !== 'string' || !validator.isEmail(updates.email.trim())) {
                return res.status(400).json({ status: false, message: "Invalid email format." });
            }
            const normalizedNewEmail = updates.email.trim().toLowerCase();
            if (normalizedNewEmail !== user.email) {
                if (String(user._id) !== String(req.user.id) && req.user.role !== 'SUPER_ADMIN') {
                    return res.status(403).json({
                        status: false,
                        message: "PERMISSION DENIED: Only SUPER_ADMIN can change another user's email."
                    });
                }
                const existingUser = await UserSchema.findOne({ email: normalizedNewEmail });
                if (existingUser) {
                    return res.status(400).json({
                        status: false,
                        message: "User with this email already exists."
                    });
                }
                safeUpdates.email = normalizedNewEmail;
                safeUpdates.isEmailVerified = false;
                safeUpdates.isVerified = false;
            }
        }

        if (updates.mobile) {
            if (!/^\+\d{1,3}\d{9,12}$/.test(updates.mobile)) {
                return res.status(400).json({ status: false, message: 'A valid mobile number with country code is required (e.g., +94701234567).' });
            }
            safeUpdates.mobile = updates.mobile;
        }

        if (safeUpdates.firstName || safeUpdates.lastName) {
            const newFirst = safeUpdates.firstName || user.firstName;
            const newLast = safeUpdates.lastName || user.lastName;
            safeUpdates.userName = `${newFirst} ${newLast}`.trim();
        }

        if (Object.keys(safeUpdates).length === 0) {
            return res.status(200).json({ status: false, message: 'NO CHANGES MADE' });
        }

        const updateQuery = passwordUpdated
            ? { $set: safeUpdates, $inc: { tokenVersion: 1 } }
            : { $set: safeUpdates };

        const result = await UserSchema.updateOne({ _id: userId }, updateQuery);
        if (result.modifiedCount > 0) {
            return res.status(200).json({
                status: true,
                message: 'USER UPDATED SUCCESSFULLY',
            });
        } else {
            return res.status(200).json({ status: false, message: 'NO CHANGES MADE' });
        }
    } catch (error) {
        return res.status(500).json({
            status: false,
            message: 'SERVER ERROR',
            ...(process.env.NODE_ENV === 'development' ? { error: error.message } : {})
        });
    }
};

const updateUserRole = async (req, res) => {
    const userId = req.params.id;
    const { role, adminPassword } = req.body;
    const requestUserRole = req.user.role;

    if (requestUserRole !== 'SUPER_ADMIN') {
        return res.status(403).json({ status: false, message: 'ONLY SUPER_ADMIN CAN CHANGE ROLES' });
    }

    if (!mongoose.isValidObjectId(userId)) {
        return res.status(400).json({ status: false, message: 'Invalid user ID format.' });
    }

    if (!adminPassword || typeof adminPassword !== 'string') {
        return res.status(400).json({ status: false, message: 'ADMIN PASSWORD REQUIRED' });
    }

    const validRoles = ['USER', 'ADMIN', 'DIRECTOR', 'REVIEWER'];
    if (!validRoles.includes(role)) {
        return res.status(400).json({ status: false, message: 'INVALID ROLE PROVIDED' });
    }

    try {
        const adminUser = await UserSchema.findById(req.user.id);
        const isPasswordCorrect = adminUser && await bcrypt.compare(adminPassword, adminUser.password);

        if (!isPasswordCorrect) {
            return res.status(401).json({ status: false, message: 'INCORRECT ADMIN PASSWORD' });
        }

        const user = await UserSchema.findOne({ _id: userId });
        if (!user) {
            return res.status(404).json({ status: false, message: 'USER NOT FOUND' });
        }
        const result = await UserSchema.updateOne({ _id: userId }, { $set: { role: role } });
        if (result.modifiedCount > 0) {
            return res.status(200).json({
                status: true,
                message: 'USER ROLE UPDATED SUCCESSFULLY',
            });
        } else {
            return res.status(200).json({ status: false, message: 'NO CHANGES MADE' });
        }
    } catch (error) {
        return res.status(500).json({
            status: false,
            message: 'SERVER ERROR',
            ...(process.env.NODE_ENV === 'development' ? { error: error.message } : {})
        });
    }
};

const getAllUsers = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;
        const query = { role: { $ne: 'SUPER_ADMIN' } };

        const users = await UserSchema.find(query)
            .select('_id firstName lastName mobile email userName avatar designation institution country role activeState isVerified isEmailVerified lastLoginTime createdAt')
            .skip(skip)
            .limit(limit)
            .sort({ createdAt: -1 });

        const totalUsers = await UserSchema.countDocuments(query);
        const totalPages = Math.ceil(totalUsers / limit);

        return res.status(200).json({
            status: true,
            message: 'USERS RETRIEVED SUCCESSFULLY.',
            data: users,
            totalUsers,
            totalPages,
            currentPage: page
        });
    } catch (error) {
        return res.status(500).json({
            status: false,
            message: 'SERVER ERROR.PLEASE TRY AGAIN LATER.',
        });
    }
};

const deleteUser = async (req, res) => {
    const { userId, adminPassword } = req.body || {};
    const requestUserRole = req.user.role;

    if (requestUserRole !== 'SUPER_ADMIN' && requestUserRole !== 'ADMIN') {
        return res.status(403).json({
            status: false,
            message: 'PERMISSION DENIED'
        });
    }

    if (!mongoose.isValidObjectId(userId)) {
        return res.status(400).json({
            status: false,
            message: 'Invalid user ID format.'
        });
    }

    if (!adminPassword || typeof adminPassword !== 'string') {
        return res.status(400).json({
            status: false,
            message: 'ADMIN PASSWORD REQUIRED'
        });
    }

    if (String(userId) === String(req.user.id)) {
        return res.status(400).json({
            status: false,
            message: 'You cannot delete your own account.'
        });
    }

    const session = await startSession();
    session.startTransaction();

    try {
        const adminUser = await UserSchema.findById(req.user.id);

        if (!adminUser || (adminUser.role !== 'SUPER_ADMIN' && adminUser.role !== 'ADMIN')) {
            await session.abortTransaction();
            await session.endSession();
            return res.status(403).json({
                status: false,
                message: 'PERMISSION DENIED'
            });
        }

        const isPasswordCorrect = await bcrypt.compare(adminPassword, adminUser.password);
        if (!isPasswordCorrect) {
            await session.abortTransaction();
            await session.endSession();
            return res.status(401).json({
                status: false,
                message: 'INCORRECT ADMIN PASSWORD'
            });
        }

        const user = await UserSchema.findById(userId);
        if (!user) {
            await session.abortTransaction();
            await session.endSession();
            return res.status(404).json({ status: false, message: 'USER NOT FOUND' });
        }

        if (user.role === 'SUPER_ADMIN') {
            await session.abortTransaction();
            await session.endSession();
            return res.status(403).json({
                status: false,
                message: 'CANNOT DELETE SUPER_ADMIN USERS'
            });
        }

        if (user.role === 'ADMIN' && requestUserRole !== 'SUPER_ADMIN') {
            await session.abortTransaction();
            await session.endSession();
            return res.status(403).json({
                status: false,
                message: 'ONLY SUPER_ADMIN CAN DELETE ADMIN USERS'
            });
        }

        // Different deletion logic based on user role
        if (user.role === 'USER') {
            // For USER role - delete proposals and S3 files


            const [investorProposals, researchInvestmentProposals, researchProposals] = await Promise.all([
                InvestorApplicationSchema.find({ userId: userId }),
                ResearchInvestmentApplicationSchema.find({ userId: userId }),
                ResearchProposalApplicationSchema.find({ userId: userId })
            ]);



            // Delete files from S3 for all proposal types
            const s3DeletionPromises = [];

            for (const proposal of investorProposals) {
                s3DeletionPromises.push(deleteProposalFilesFromS3(proposal, 'InvestorApplication'));
            }

            for (const proposal of researchInvestmentProposals) {
                s3DeletionPromises.push(deleteProposalFilesFromS3(proposal, 'ResearchInvestmentApplication'));
            }

            for (const proposal of researchProposals) {
                s3DeletionPromises.push(deleteProposalFilesFromS3(proposal, 'ResearchProposalApplication'));
            }

            await Promise.all(s3DeletionPromises);


            // Delete all proposals from database
            await Promise.all([
                InvestorApplicationSchema.deleteMany({ userId: userId }),
                ResearchInvestmentApplicationSchema.deleteMany({ userId: userId }),
                ResearchProposalApplicationSchema.deleteMany({ userId: userId })
            ]);

        } else if (user.role === 'DIRECTOR' || user.role === 'ADMIN') {
            // For DIRECTOR/ADMIN role - delete their created news content


            // Find news created by this user
            const userNews = await NewsSchema.find({ user: userId });


            // Delete news images from S3 (if any)
            for (const news of userNews) {
                if (news.image) {
                    try {
                        const fileName = extractFileNameFromUrl(news.image);
                        if (fileName) {
                            const deleteSuccess = await deleteFileFromAws(fileName);
                            if (deleteSuccess) {

                            }
                        }
                    } catch (error) {

                    }
                }
            }

            // Delete news from database
            await NewsSchema.deleteMany({ user: userId });

        }

        // Delete the user
        const deleteResult = await UserSchema.deleteOne({ _id: userId });

        if (deleteResult.deletedCount > 0) {
            await session.commitTransaction();
            await session.endSession();
            return res.status(200).json({
                status: true,
                message: `${user.role} USER DELETED SUCCESSFULLY`,
            });
        } else {
            await session.abortTransaction();
            await session.endSession();
            return res.status(200).json({ status: false, message: 'NO DELETION OCCURRED' });
        }
    } catch (error) {
        await session.abortTransaction();
        await session.endSession();
        return res.status(500).json({
            status: false,
            message: 'SERVER ERROR',
            ...(process.env.NODE_ENV === 'development' ? { error: error.message } : {})
        });
    }
};

const collectUrlsFromValue = (val, target) => {
    if (!val) return;
    if (typeof val === 'string') {
        if (/^https?:\/\//i.test(val)) target.push(val);
        return;
    }
    if (Array.isArray(val)) {
        val.forEach((item) => collectUrlsFromValue(item, target));
        return;
    }
    if (typeof val === 'object') {
        Object.values(val).forEach((nested) => collectUrlsFromValue(nested, target));
    }
};

// Helper function to delete files from S3 bucket
const deleteProposalFilesFromS3 = async (proposal, proposalType) => {
    const filesToDelete = [];

    try {
        // Based on proposal type, extract file URLs
        if (proposalType === 'ResearchProposalApplication') {
            // Handle ResearchProposalApplication files
            if (proposal.supportingDocuments && Array.isArray(proposal.supportingDocuments)) {
                filesToDelete.push(...proposal.supportingDocuments.filter(url => url));
            }
            if (proposal.certifications && Array.isArray(proposal.certifications)) {
                filesToDelete.push(...proposal.certifications.filter(url => url));
            }
        } else if (proposalType === 'ResearchInvestmentApplication') {
            // Handle ResearchInvestmentApplication files
            if (proposal.certificationsDocuments && Array.isArray(proposal.certificationsDocuments)) {
                filesToDelete.push(...proposal.certificationsDocuments.filter(url => url));
            }
            if (proposal.extraCertificationsDocuments && Array.isArray(proposal.extraCertificationsDocuments)) {
                filesToDelete.push(...proposal.extraCertificationsDocuments.filter(url => url));
            }
        } else if (proposalType === 'CommercializationApplication') {
            collectUrlsFromValue(proposal.requiredDocuments, filesToDelete);
        } else if (proposalType === 'InvestorMatchingV2') {
            collectUrlsFromValue(proposal.attachments, filesToDelete);
            collectUrlsFromValue(proposal.declaration?.authorizedSignatorySignatureUrl, filesToDelete);
        } else if (proposalType === 'RndApplicationV2') {
            collectUrlsFromValue(proposal.documents, filesToDelete);
            collectUrlsFromValue(proposal.declarations?.piSignatureUrl, filesToDelete);
            collectUrlsFromValue(proposal.declarations?.headOfInstituteSignatureUrl, filesToDelete);
        }
        // Note: InvestorApplication doesn't seem to have file uploads based on schema

        // Delete each file from S3
        for (const fileUrl of filesToDelete) {
            try {
                const fileName = extractFileNameFromUrl(fileUrl);
                if (fileName) {
                    await deleteFileFromAws(fileName);
                }
            } catch (error) {
                console.error(`Error deleting file ${fileUrl}:`, error);
            }
        }


    } catch (error) {

    }
};

const deleteUserProposal = async (req, res) => {
    try {
        const { userId } = req.params;
        const { proposalId, password } = req.body;
        const requestingUserId = req.user.id;

        // Validate ObjectId format
        if (!mongoose.Types.ObjectId.isValid(proposalId)) {
            return res.status(400).json({
                status: false,
                message: 'INVALID PROPOSAL ID FORMAT'
            });
        }

        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({
                status: false,
                message: 'INVALID USER ID FORMAT'
            });
        }

        // Verify that the requesting user is the owner of the proposal
        if (requestingUserId !== userId) {
            return res.status(403).json({
                status: false,
                message: 'PERMISSION DENIED: You can only delete your own proposals'
            });
        }

        // Verify user password for security
        const user = await UserSchema.findById(userId);
        if (!user) {
            return res.status(404).json({
                status: false,
                message: 'USER NOT FOUND'
            });
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({
                status: false,
                message: 'INVALID PASSWORD'
            });
        }

        // First, check if the proposal exists in any of the V1 or V2 collections owned by the user
        const proposalSources = [
            { Model: InvestorApplicationSchema, name: 'InvestorApplication' },
            { Model: ResearchProposalApplicationSchema, name: 'ResearchProposalApplication' },
            { Model: ResearchInvestmentApplicationSchema, name: 'ResearchInvestmentApplication' },
            { Model: CommercializationApplicationSchema, name: 'CommercializationApplication' },
            { Model: InvestorMatchingV2Schema, name: 'InvestorMatchingV2' },
            { Model: RndApplicationV2Schema, name: 'RndApplicationV2' },
        ];

        const foundResults = await Promise.all(
            proposalSources.map(({ Model }) => Model.findOne({ _id: proposalId, userId: userId }))
        );

        const matchedIndex = foundResults.findIndex(Boolean);
        if (matchedIndex === -1) {
            return res.status(404).json({
                status: false,
                message: 'PROPOSAL NOT FOUND OR NOT OWNED BY USER'
            });
        }

        const matchedSource = proposalSources[matchedIndex];
        const matchedProposal = foundResults[matchedIndex];

        // Delete files from S3 bucket before deleting from database
        await deleteProposalFilesFromS3(matchedProposal, matchedSource.name);

        // Now delete the found proposal from database
        const deleteResult = await matchedSource.Model.deleteOne({ _id: proposalId, userId: userId });
        const deletedFrom = matchedSource.name;



        if (!deleteResult || deleteResult.deletedCount === 0) {
            return res.status(500).json({
                status: false,
                message: 'FAILED TO DELETE PROPOSAL'
            });
        }



        return res.status(200).json({
            status: true,
            message: 'PROPOSAL DELETED SUCCESSFULLY',
            deletedFrom: deletedFrom
        });

    } catch (error) {

        return res.status(500).json({
            status: false,
            message: 'SERVER ERROR',
            ...(process.env.NODE_ENV === 'development' ? { error: error.message } : {})
        });
    }
};

async function getAllUserProposals(req, res) {
    try {
        const userId = req.params.userId;

        if (!mongoose.isValidObjectId(userId)) {
            return res.status(400).json({ status: false, message: 'Invalid user ID format.' });
        }

        // IDOR Prevention: regular USER can only view their own proposals
        if (req.user.role === 'USER' && String(req.user.id) !== String(userId)) {
            return res.status(403).json({ status: false, message: 'PERMISSION DENIED: You can only view your own proposals.' });
        }

        const [proposalsType1, proposalsType2, proposalsType3] = await Promise.all([
            InvestorApplicationSchema.find({ userId: userId })
                .populate({ path: 'userId', select: 'firstName lastName -_id' })
                .populate({ path: 'significance', select: '-_id' })
                .populate({ path: 'existingResources', select: '-_id' })
                .populate({ path: 'requiredAssistanceFromGovernment', select: '-_id' })
                .lean(),

            ResearchProposalApplicationSchema.find({ userId: userId })
                .populate({ path: 'userId', select: 'firstName lastName -_id' })
                .populate({ path: 'significance', select: '-_id' })
                .populate({ path: 'intellectualProperty', select: '-_id' })
                .lean(),

            ResearchInvestmentApplicationSchema.find({ userId: userId })
                .populate({ path: 'userId', select: 'firstName lastName -_id' })
                .populate({ path: 'significance', select: '-_id' })
                .populate({ path: 'intellectualProperty', select: '-_id' })
                .populate({ path: 'requiredAssistanceFromGovernment', select: '-_id' })
                .lean()
        ]);
        const allProposals = {
            investorApplications: proposalsType1,
            researchProposals: proposalsType2,
            researchInvestments: proposalsType3
        };

        return res.status(200).json({ status: true, data: allProposals });
    } catch (error) {

        return res.status(500).json({
            status: false,
            message: 'Error fetching proposals',
            ...(process.env.NODE_ENV === 'development' ? { error: error.message } : {})
        });
    }
}

const changePassword = async (req, res) => {
    try {
        const userId = req.user.id; // From auth middleware
        const { oldPassword, newPassword, confirmNewPassword } = req.body;

        // Validate input
        if (!oldPassword || !newPassword || !confirmNewPassword) {
            return res.status(400).json({
                status: false,
                message: 'All fields are required'
            });
        }

        if (newPassword !== confirmNewPassword) {
            return res.status(400).json({
                status: false,
                message: 'New passwords do not match'
            });
        }

        // Password strength validation
        if (!validatePasswordStrength(newPassword)) {
            return res.status(400).json({
                status: false,
                message: PASSWORD_REQUIREMENTS_MESSAGE
            });
        }

        // Find user
        const user = await UserSchema.findById(userId);
        if (!user) {
            return res.status(404).json({
                status: false,
                message: 'User not found'
            });
        }

        // Verify old password
        const isOldPasswordValid = await bcrypt.compare(oldPassword, user.password);
        if (!isOldPasswordValid) {
            return res.status(401).json({
                status: false,
                message: 'Current password is incorrect'
            });
        }

        // Hash new password
        const hashedNewPassword = await bcrypt.hash(newPassword, 10);

        // Update password, clear mustChangePassword, record passwordChangedAt, and bump tokenVersion
        const updatedUser = await UserSchema.findByIdAndUpdate(
            userId,
            {
                $set: {
                    password: hashedNewPassword,
                    confirmPassword: hashedNewPassword,
                    mustChangePassword: false,
                    passwordChangedAt: new Date(),
                },
                $inc: { tokenVersion: 1 },
            },
            { new: true }
        );

        const nextTokenVersion = updatedUser?.tokenVersion ?? ((user.tokenVersion || 0) + 1);
        const newToken = jwt.sign(
            {
                email: user.email,
                role: user.role,
                id: user._id,
                userName: user.userName,
                tokenVersion: nextTokenVersion,
            },
            process.env.SECRET_KEY,
            { algorithm: 'HS256', expiresIn: 3600 }
        );
        setAuthCookie(req, res, newToken);

        return res.status(200).json({
            status: true,
            message: 'Password changed successfully'
        });

    } catch (error) {

        return res.status(500).json({
            status: false,
            label: 'SERVER_ERROR',
            message: 'Something went wrong. Please try again later.'
        });
    }
};

const signOut = async (req, res) => {
    clearAuthCookie(req, res);
    return res.status(200).json({
        status: true,
        message: 'Signed out successfully.'
    });
};

const getCurrentUser = async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            clearAuthCookie(req, res);
            return res.status(401).json({ status: false, message: 'Not authenticated.' });
        }

        const user = await UserSchema.findById(userId).select('email role userName activeState mustChangePassword');
        if (!user || !user.activeState) {
            clearAuthCookie(req, res);
            return res.status(401).json({ status: false, message: 'Session is no longer valid.' });
        }

        return res.status(200).json({
            status: true,
            user: {
                id: user._id,
                email: user.email,
                role: user.role,
                userName: user.userName
            },
            mustChangePassword: Boolean(user.mustChangePassword)
        });
    } catch (error) {
        return res.status(500).json({
            status: false,
            label: 'SERVER_ERROR',
            message: 'Failed to retrieve current session.'
        });
    }
};

module.exports = {
    initializeAdmin,
    signUp,
    signIn,
    signOut,
    getCurrentUser,
    forgotPassword,
    resetPassword,
    verifyEmailWithOtp,
    resendOTP,
    createDirector,
    getAllDirectors,
    updateUser,
    updateUserRole,
    getAllUsers,
    deleteUser,
    deleteUserProposal,
    getAllUserProposals,
    changePassword,
};
