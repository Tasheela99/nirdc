const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const cors = require('cors');
const compression = require('compression');
const helmet = require('helmet');
const mongoSanitize = require('express-mongo-sanitize');
require('dotenv').config();
const fileUpload = require('express-fileupload');


const PORT = process.env.SERVER_PORT || 3000;
const DB_CONNECTION_STRING = process.env.DB_CONNECTION_STRING;

const UserRoute = require('./routes/UserRoute');
const InvestmentQuestionnaireRoute = require('./routes/InvestorApplicationRoute');
const ResearchInvestmentApplicationRoute = require('./routes/ResearchInvestmentApplicationRoute');
const ResearchProposalApplicationRoute = require('./routes/ResearchProposalApplicationRoute');
const NewsRoute = require('./routes/NewsRoute');
const AnnouncementRoute = require('./routes/AnnouncementRoute');
const BlogRoute = require('./routes/BlogRoute');
const AdRoute = require('./routes/AdRoute');
const HomePageDetailsRoute = require('./routes/HomePageDetailsRoute');
const UserController = require('./controllers/UserController');
const { globalLimiter, authLimiter } = require('./utils/RateLimiterUtil');

const app = express();
app.set('trust proxy', 1);

app.use(globalLimiter);
app.use(helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            baseUri: ["'self'"],
            formAction: ["'self'"],
            frameAncestors: ["'self'"],
            scriptSrc: ["'self'", "https://www.googletagmanager.com"],
            styleSrc: ["'self'", "'unsafe-inline'"],
            imgSrc: [
                "'self'",
                "data:",
                "blob:",
                "https://*.amazonaws.com",
                "https://www.google-analytics.com",
                "https://*.google-analytics.com",
                "https://*.googletagmanager.com",
            ],
            mediaSrc: ["'self'", "https://*.amazonaws.com", "blob:"],
            connectSrc: [
                "'self'",
                "https://*.amazonaws.com",
                "https://www.google-analytics.com",
                "https://*.google-analytics.com",
                "https://*.analytics.google.com",
                "https://*.googletagmanager.com",
            ],
            fontSrc: ["'self'", "data:"],
            objectSrc: ["'none'"],
            upgradeInsecureRequests: process.env.NODE_ENV === 'production' ? [] : null,
        },
    },
}));
app.use(compression());
const UnopenedProposalsRoute = require('./routes/UnopenedProposalsRoute');
app.use(bodyParser.urlencoded({ extended: false, limit: '2mb' }));
app.use(bodyParser.json({ limit: '2mb' }));
app.use(mongoSanitize()); // Prevent NoSQL injection on parsed request body

// Safe CORS configuration with origin validation
const isProduction = process.env.NODE_ENV === 'production';
const allowedOrigins = [
    process.env.FRONTEND_URL,
    ...(isProduction ? [] : [
        'http://localhost:5173',
        'http://127.0.0.1:5173',
        'http://localhost:3000',
        'http://127.0.0.1:3000',
    ]),
    ...(process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(',').map(o => o.trim()) : [])
].filter(Boolean);

const corsOptions = {
    origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        if (
            allowedOrigins.includes(origin) ||
            (!isProduction && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin))
        ) {
            return callback(null, true);
        }
        const err = new Error('CORS policy: This origin is not allowed.');
        err.status = 403;
        err.label = 'CORS_FORBIDDEN';
        return callback(err);
    },
    credentials: true,
    optionsSuccessStatus: 200,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: [
        'Content-Type',
        'Authorization',
        'X-Requested-With',
        'Accept',
        'Origin',
        'Access-Control-Request-Method',
        'Access-Control-Request-Headers'
    ],
    exposedHeaders: ['Authorization']
};

app.use(cors(corsOptions));

// Handle preflight requests
app.options('*', cors(corsOptions));

app.use(
    fileUpload({
        useTempFiles: true,
        tempFileDir: require('os').tmpdir(),
        limits: { fileSize: 50 * 1024 * 1024 }, // 50 MB limit
    })
);

// Lightweight unauthenticated health check before DB connection middleware
app.get('/', (req, res) => {
    res.status(200).json({ status: true, message: 'NIRDC Backend API is running' });
});

app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok' });
});

// Security headers (supplementary — helmet handles most)
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Credentials', 'true');
    res.header('Access-Control-Expose-Headers', 'Authorization');
    next();
});

const logger = require('./utils/LoggerUtil');
const errorHandler = require('./middleware/ErrorHandlerMiddleware');

let isDbConnected = false;
const connectDB = async () => {
    if (isDbConnected || mongoose.connection.readyState >= 1) {
        return;
    }
    try {
        await mongoose.connect(DB_CONNECTION_STRING);
        isDbConnected = true;
        logger.info('✅ MongoDB connected successfully');
        try {
            await UserController.initializeAdmin();
            logger.info('✅ Admin initialized');
        } catch (error) {
            logger.error('❌ Failed to initialize admin:', { error: error.message });
        }
    } catch (error) {
        logger.error('❌ Failed to connect to MongoDB:', { error: error.message });
        throw error;
    }
};

// Ensure DB is connected for serverless environments
app.use((req, res, next) => {
    connectDB().then(() => next()).catch(next);
});

if (process.env.NODE_ENV !== 'production' && !process.env.VERCEL) {
    connectDB().then(() => {
        const server = app.listen(PORT, () => {
            logger.info(`🚀 Server is running on port ${PORT}`);
        });
        server.requestTimeout = 600000;
        server.timeout = 600000;
    });
}

app.use('/api/v1/users/sign-in', authLimiter);
app.use('/api/v1/users', UserRoute);
app.use('/api/v1/investment-questionnaire', InvestmentQuestionnaireRoute);
app.use('/api/v1/research-investment-questionnaire', ResearchInvestmentApplicationRoute);
app.use('/api/v1/research-proposal-questionnaire', ResearchProposalApplicationRoute);
const CommercializationApplicationRoutes = require('./routes/CommercializationApplicationRoutes');
app.use('/api/v1/commercialization-questionnaire', CommercializationApplicationRoutes);
app.use('/api/v1/news', NewsRoute);
app.use('/api/v1/announcements', AnnouncementRoute);
app.use('/api/v1/blogs', BlogRoute);
app.use('/api/v1/ads', AdRoute);
app.use('/api/v1/home-page-details', HomePageDetailsRoute);
app.use('/api/v1/proposals', UnopenedProposalsRoute);

// Homepage Sections (Multi-language)
const HeroSectionRoute = require('./routes/HeroSectionRoute');
const VisionMissionRoute = require('./routes/VisionMissionRoute');
const PartnerCardRoute = require('./routes/PartnerCardRoute');
const ContactInfoRoute = require('./routes/ContactInfoRoute');

app.use('/api/v1/hero-section', HeroSectionRoute);
app.use('/api/v1/vision-mission', VisionMissionRoute);
app.use('/api/v1/partner-cards', PartnerCardRoute);
app.use('/api/v1/contact-info', ContactInfoRoute);

// About Us Sections
const AboutUsRoute = require('./routes/AboutUsRoute');
app.use('/api/v1/about', AboutUsRoute);


const ReviewerConfigRoute = require('./routes/ReviewerConfigRoute');
const McqRoute = require('./routes/McqRoute');
const ReviewAssignmentRoute = require('./routes/ReviewAssignmentRoute');
const ReviewerRegistrationRoute = require('./routes/reviewerRegistrationRoutes');
const DownloadRoute = require('./routes/DownloadRoute');
const InquiryRoute = require('./routes/InquiryRoute');
const HeadOfficeOfficerRoute = require('./routes/HeadOfficeOfficerRoute');

app.use('/api/v1/reviewer-config', ReviewerConfigRoute);
app.use('/api/v1', McqRoute); 
app.use('/api/v1/review-assignments', ReviewAssignmentRoute);
app.use('/api/v1/reviewer-registration', ReviewerRegistrationRoute);
app.use('/api/v1/downloads', DownloadRoute);
app.use('/api/v1/inquiries', InquiryRoute);
app.use('/api/v1/head-office-officers', HeadOfficeOfficerRoute);

// API v2 - Application forms
const CommercializationApplicationV2Route = require('./routes/CommercializationApplicationV2Route');
const ResearchCommercializationApplicationV2Route = require('./routes/ResearchCommercializationApplicationV2Route');
const InvestorMatchingV2Route = require('./routes/InvestorMatchingV2Route');
const RndApplicationV2Route = require('./routes/RndApplicationV2Route');
const ProblemSolvingV2Route = require('./routes/ProblemSolvingV2Route');

app.use('/api/v2/commercialization-applications', CommercializationApplicationV2Route);
app.use('/api/v2/research-commercialization-applications', ResearchCommercializationApplicationV2Route);
app.use('/api/v2/investor-matching-applications', InvestorMatchingV2Route);
app.use('/api/v2/rnd-applications', RndApplicationV2Route);
app.use('/api/v2/problem-solving-applications', ProblemSolvingV2Route);

app.use((req, res) => {
    res.status(404).json({ status: false, message: 'Route not found' });
});

// Global Error Handler Middleware
app.use(errorHandler);

module.exports = app;

