const { describe, it, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFile } = require('node:child_process');
const { promisify } = require('node:util');
const express = require('express');
const bodyParser = require('body-parser');
const fileUpload = require('express-fileupload');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const nodemailer = require('nodemailer');

const execFileAsync = promisify(execFile);

process.env.SECRET_KEY = process.env.SECRET_KEY || 'test-security-remediation-secret-key';

const FileUploadAwsUtil = require('../utils/FileUploadAwsUtil');
const EmailUtil = require('../utils/EmailUtil');
const { AUTH_COOKIE_NAME } = require('../utils/AuthCookieUtil');
const SlugUtil = require('../utils/SlugUtil');
const cacheService = require('../services/CacheService');

// Routes & Controllers & Models
const Mcq = require('../schemas/McqSchema');
const ReviewerRegistrationSession = require('../schemas/ReviewerRegistrationSessionSchema');
const McqRoute = require('../routes/McqRoute');
const reviewerRegistrationRoutes = require('../routes/reviewerRegistrationRoutes');
const UserSchema = require('../schemas/UserSchema');
const UserRoute = require('../routes/UserRoute');
const ReviewAssignment = require('../schemas/ReviewAssignmentSchema');
const ReviewAssignmentRoute = require('../routes/ReviewAssignmentRoute');
const CommercializationApplicationV2Route = require('../routes/CommercializationApplicationV2Route');
const ResearchCommercializationApplicationV2Route = require('../routes/ResearchCommercializationApplicationV2Route');
const InvestorMatchingV2Route = require('../routes/InvestorMatchingV2Route');
const RndApplicationV2Route = require('../routes/RndApplicationV2Route');
const ProblemSolvingV2Route = require('../routes/ProblemSolvingV2Route');
const CommercializationApplication = require('../schemas/CommercializationApplicationSchema');
const ResearchCommercializationApplicationV2 = require('../schemas/ResearchCommercializationApplicationV2Schema');
const InvestorMatchingV2 = require('../schemas/InvestorMatchingV2Schema');
const RndApplicationV2 = require('../schemas/RndApplicationV2Schema');
const ProblemSolvingV2 = require('../schemas/ProblemSolvingV2Schema');
const CommercializationApplicationController = require('../controllers/CommercializationApplicationController');
const DownloadSchema = require('../schemas/DownloadSchema');
const DownloadRoute = require('../routes/DownloadRoute');
const HomePageDetailsSchema = require('../schemas/HomePageDetailsSchema');
const HomePageDetailsRoute = require('../routes/HomePageDetailsRoute');
const Inquiry = require('../schemas/InquirySchema');
const InquiryRoute = require('../routes/InquiryRoute');
const ResearchProposalApplicationSchema = require('../schemas/ResearchProposalApplicationSchema');

const VALID_PDF_BYTES = Buffer.from('%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\n%%EOF');

/** Creates a thenable Mongoose-like query object supporting .select/.lean/.populate/.sort/.skip/.limit. */
function asQuery(result) {
  const q = {
    select() { return q; },
    lean() { return q; },
    populate() { return q; },
    sort() { return q; },
    skip() { return q; },
    limit() { return q; },
    then(resolve, reject) {
      return Promise.resolve(result).then(resolve, reject);
    },
  };
  return q;
}

function makeToken(payload) {
  return jwt.sign(payload, process.env.SECRET_KEY, { algorithm: 'HS256', expiresIn: '1h' });
}

// Unique synthetic X-Forwarded-For per call so express-rate-limit never collides across tests
let ipCounter = 1;
function nextIpHeaders(extra = {}) {
  ipCounter += 1;
  return { 'X-Forwarded-For': `10.99.${Math.floor(ipCounter / 250)}.${ipCounter % 250}`, ...extra };
}

describe('Security Remediation Regression Suite (M5)', () => {
  let server;
  let baseUrl;
  let prevAwsBucket;
  let prevAwsRegion;
  let prevForceDbCheck;
  let prevAdminEmail;

  // Sent email & S3 command logs
  let sentEmails = [];
  let s3Commands = [];

  // Shared mock stores
  let sessionsById = new Map();
  let usersStore = [];
  let savedUsers = [];
  let deletedSessions = [];
  let assignmentsStore = [];
  let v2DocsById = new Map();
  let downloadsFindFilters = [];
  let commFindQueries = [];
  let homePageDoc = null;

  // Originals to restore
  let originals = {};
  let mailProto;

  before(async () => {
    prevAwsBucket = process.env.AWS_BUCKET_NAME;
    prevAwsRegion = process.env.AWS_REGION;
    prevForceDbCheck = process.env.FORCE_AUTH_DB_CHECK;
    prevAdminEmail = process.env.ADMIN_USER_EMAIL;

    process.env.AWS_BUCKET_NAME = 'nirdc-test-bucket';
    process.env.AWS_REGION = 'ap-southeast-1';
    process.env.ADMIN_USER_EMAIL = 'admin@nirdc.gov.lk';

    // Stub S3 client
    originals.s3Send = FileUploadAwsUtil.s3Client.send;
    FileUploadAwsUtil.s3Client.send = async (cmd) => {
      s3Commands.push({ name: cmd.constructor.name, input: cmd.input });
      return {};
    };

    // Stub nodemailer Mail.prototype.sendMail
    mailProto = Object.getPrototypeOf(nodemailer.createTransport({ jsonTransport: true }));
    originals.sendMail = mailProto.sendMail;
    mailProto.sendMail = async function mockedSendMail(mailOptions) {
      sentEmails.push(mailOptions);
      return { messageId: 'mock-msg-id' };
    };

    // Save model method originals
    originals.McqAggregate = Mcq.aggregate;
    originals.McqFind = Mcq.find;
    originals.SessionFindOne = ReviewerRegistrationSession.findOne;
    originals.SessionDeleteOne = ReviewerRegistrationSession.deleteOne;
    originals.SessionSave = ReviewerRegistrationSession.prototype.save;
    originals.UserFindOne = UserSchema.findOne;
    originals.UserFindById = UserSchema.findById;
    originals.UserFindByIdAndUpdate = UserSchema.findByIdAndUpdate;
    originals.UserFindByIdAndDelete = UserSchema.findByIdAndDelete;
    originals.UserSave = UserSchema.prototype.save;
    originals.ReviewFindOne = ReviewAssignment.findOne;
    originals.DownloadFind = DownloadSchema.find;
    originals.DownloadSave = DownloadSchema.prototype.save;
    originals.DownloadFindById = DownloadSchema.findById;
    originals.CommFind = CommercializationApplication.find;
    originals.CommCount = CommercializationApplication.countDocuments;
    originals.HomeFindOne = HomePageDetailsSchema.findOne;
    originals.InquirySave = Inquiry.prototype.save;

    // V2 models
    const v2Models = [
      CommercializationApplication,
      ResearchCommercializationApplicationV2,
      InvestorMatchingV2,
      RndApplicationV2,
      ProblemSolvingV2,
    ];
    originals.v2Models = v2Models.map((M) => ({
      Model: M,
      findById: M.findById,
      findByIdAndDelete: M.findByIdAndDelete,
    }));

    // Wire mocks
    Mcq.aggregate = async () => [];
    Mcq.find = () => asQuery([]);

    ReviewerRegistrationSession.findOne = async ({ sessionId }) => sessionsById.get(sessionId) || null;
    ReviewerRegistrationSession.deleteOne = async ({ sessionId }) => {
      deletedSessions.push(sessionId);
      sessionsById.delete(sessionId);
      return { deletedCount: 1 };
    };
    ReviewerRegistrationSession.prototype.save = async function mockedSessionSave() {
      sessionsById.set(this.sessionId, this);
      return this;
    };

    UserSchema.findOne = (query) => {
      const match = usersStore.find((u) => {
        if (query.email !== undefined && u.email !== query.email) return false;
        if (query.passwordResetToken !== undefined && u.passwordResetToken !== query.passwordResetToken) return false;
        if (query.mobile !== undefined && u.mobile !== query.mobile) return false;
        return true;
      }) || null;
      return asQuery(match);
    };
    UserSchema.findById = (id) => {
      const match = usersStore.find((u) => String(u._id) === String(id)) || null;
      return asQuery(match);
    };
    UserSchema.findByIdAndUpdate = async (id, update) => {
      const user = usersStore.find((u) => String(u._id) === String(id));
      if (!user) return null;
      if (update?.$set) Object.assign(user, update.$set);
      if (update?.$inc) {
        for (const [k, v] of Object.entries(update.$inc)) {
          user[k] = (user[k] || 0) + v;
        }
      }
      return user;
    };
    UserSchema.findByIdAndDelete = async (id) => {
      const idx = usersStore.findIndex((u) => String(u._id) === String(id));
      if (idx === -1) return null;
      return usersStore.splice(idx, 1)[0];
    };
    UserSchema.prototype.save = async function mockedUserSave() {
      savedUsers.push(this);
      usersStore.push(this);
      return this;
    };

    ReviewAssignment.findOne = (query) => {
      const match = assignmentsStore.find((a) => {
        if (query._id !== undefined && String(a._id) !== String(query._id)) return false;
        if (query.proposalId !== undefined && String(a.proposalId) !== String(query.proposalId)) return false;
        if (query.reviewerId !== undefined && String(a.reviewerId) !== String(query.reviewerId)) return false;
        return true;
      }) || null;
      return asQuery(match);
    };

    for (const M of v2Models) {
      M.findById = (id) => asQuery(v2DocsById.get(String(id)) || null);
      M.findByIdAndDelete = async (id) => {
        const doc = v2DocsById.get(String(id)) || null;
        v2DocsById.delete(String(id));
        return doc;
      };
    }

    DownloadSchema.find = (filter) => {
      downloadsFindFilters.push(filter);
      return asQuery([]);
    };
    DownloadSchema.prototype.save = async function mockedDownloadSave() {
      return this;
    };
    DownloadSchema.findById = (id) => {
      const existing = {
        _id: id,
        title: { en: 'Existing', si: '', ta: '' },
        categoryKey: 'CIRCULAR',
        fileUrl: 'https://example.com/old.pdf',
        async save() { return this; },
        toObject() { return this; },
      };
      return asQuery(existing);
    };

    CommercializationApplication.find = (query) => {
      commFindQueries.push(query);
      return asQuery([]);
    };
    CommercializationApplication.countDocuments = async () => 0;

    HomePageDetailsSchema.findOne = async () => homePageDoc;
    Inquiry.prototype.save = async function mockedInquirySave() {
      return this;
    };

    const app = express();
    app.set('trust proxy', 1);
    app.use(bodyParser.json());
    app.use(bodyParser.urlencoded({ extended: false }));
    app.use(fileUpload({ useTempFiles: true, tempFileDir: os.tmpdir() }));

    app.use('/api/v1', McqRoute);
    app.use('/api/v1/reviewer-registration', reviewerRegistrationRoutes);
    app.use('/api/v1/users', UserRoute);
    app.use('/api/v1/review-assignments', ReviewAssignmentRoute);
    app.use('/api/v1/downloads', DownloadRoute);
    app.use('/api/v1/home-page-details', HomePageDetailsRoute);
    app.use('/api/v1/inquiries', InquiryRoute);

    app.use('/api/v2/commercialization-applications', CommercializationApplicationV2Route);
    app.use('/api/v2/research-commercialization-applications', ResearchCommercializationApplicationV2Route);
    app.use('/api/v2/investor-matching-applications', InvestorMatchingV2Route);
    app.use('/api/v2/rnd-applications', RndApplicationV2Route);
    app.use('/api/v2/problem-solving-applications', ProblemSolvingV2Route);

    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    baseUrl = `http://127.0.0.1:${server.address().port}`;
  });

  after(async () => {
    if (prevAwsBucket === undefined) delete process.env.AWS_BUCKET_NAME;
    else process.env.AWS_BUCKET_NAME = prevAwsBucket;
    if (prevAwsRegion === undefined) delete process.env.AWS_REGION;
    else process.env.AWS_REGION = prevAwsRegion;
    if (prevForceDbCheck === undefined) delete process.env.FORCE_AUTH_DB_CHECK;
    else process.env.FORCE_AUTH_DB_CHECK = prevForceDbCheck;
    if (prevAdminEmail === undefined) delete process.env.ADMIN_USER_EMAIL;
    else process.env.ADMIN_USER_EMAIL = prevAdminEmail;

    FileUploadAwsUtil.s3Client.send = originals.s3Send;
    mailProto.sendMail = originals.sendMail;
    Mcq.aggregate = originals.McqAggregate;
    Mcq.find = originals.McqFind;
    ReviewerRegistrationSession.findOne = originals.SessionFindOne;
    ReviewerRegistrationSession.deleteOne = originals.SessionDeleteOne;
    ReviewerRegistrationSession.prototype.save = originals.SessionSave;
    UserSchema.findOne = originals.UserFindOne;
    UserSchema.findById = originals.UserFindById;
    UserSchema.findByIdAndUpdate = originals.UserFindByIdAndUpdate;
    UserSchema.findByIdAndDelete = originals.UserFindByIdAndDelete;
    UserSchema.prototype.save = originals.UserSave;
    ReviewAssignment.findOne = originals.ReviewFindOne;
    DownloadSchema.find = originals.DownloadFind;
    DownloadSchema.prototype.save = originals.DownloadSave;
    DownloadSchema.findById = originals.DownloadFindById;
    CommercializationApplication.find = originals.CommFind;
    CommercializationApplication.countDocuments = originals.CommCount;
    HomePageDetailsSchema.findOne = originals.HomeFindOne;
    Inquiry.prototype.save = originals.InquirySave;

    for (const entry of originals.v2Models) {
      entry.Model.findById = entry.findById;
      entry.Model.findByIdAndDelete = entry.findByIdAndDelete;
    }

    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    if (cacheService.redisClient) {
      await cacheService.redisClient.quit().catch(() => {});
    }
  });

  beforeEach(() => {
    sentEmails = [];
    s3Commands = [];
    sessionsById.clear();
    usersStore = [];
    savedUsers = [];
    deletedSessions = [];
    assignmentsStore = [];
    v2DocsById.clear();
    downloadsFindFilters = [];
    commFindQueries = [];
    homePageDoc = null;
    delete process.env.FORCE_AUTH_DB_CHECK;
  });

  // -------------------------------------------------------------------------
  // 1. Reviewer MCQ & Step Bypass
  // -------------------------------------------------------------------------
  describe('1. Reviewer MCQ & Step Bypass', () => {
    it('omits correctOptionIndex on GET /mcqs/random and persists issuedMcqIds on session', async () => {
      const startRes = await fetch(`${baseUrl}/api/v1/reviewer-registration/start-session`, {
        method: 'POST',
        headers: nextIpHeaders(),
      });
      const startBody = await startRes.json();
      assert.equal(startRes.status, 201);
      const { sessionId } = startBody;

      const mcqRes = await fetch(`${baseUrl}/api/v1/mcqs/random?sessionId=${encodeURIComponent(sessionId)}`, {
        headers: nextIpHeaders(),
      });
      const mcqBody = await mcqRes.json();
      assert.equal(mcqRes.status, 200);
      assert.equal(mcqBody.data.length, 10);

      for (const q of mcqBody.data) {
        assert.equal(q.correctOptionIndex, undefined, 'correctOptionIndex must never be sent to client');
        assert.equal('correctOptionIndex' in q, false);
        assert.equal(typeof q._id, 'string');
        assert.equal(Array.isArray(q.options), true);
      }

      const stored = sessionsById.get(sessionId);
      assert.equal(stored.issuedMcqIds.length, 10);
    });

    it('rejects complete-step for mcq (403) and out-of-order steps (400)', async () => {
      const startRes = await fetch(`${baseUrl}/api/v1/reviewer-registration/start-session`, {
        method: 'POST',
        headers: nextIpHeaders(),
      });
      const { sessionId } = await startRes.json();

      // Cannot bypass MCQ via complete-step
      const mcqBypass = await fetch(`${baseUrl}/api/v1/reviewer-registration/${sessionId}/complete-step`, {
        method: 'POST',
        headers: nextIpHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ step: 'mcq' }),
      });
      assert.equal(mcqBypass.status, 403);

      // Cannot skip ahead to qualifications before whoIsReviewer
      const outOfOrder = await fetch(`${baseUrl}/api/v1/reviewer-registration/${sessionId}/complete-step`, {
        method: 'POST',
        headers: nextIpHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ step: 'qualifications' }),
      });
      assert.equal(outOfOrder.status, 400);

      // Complete steps in order up to trainingVideo, then ensure nda is blocked before MCQ pass
      for (const step of ['whoIsReviewer', 'qualifications', 'conditions', 'trainingVideo']) {
        const res = await fetch(`${baseUrl}/api/v1/reviewer-registration/${sessionId}/complete-step`, {
          method: 'POST',
          headers: nextIpHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({ step }),
        });
        assert.equal(res.status, 200);
      }

      const ndaBeforeMcq = await fetch(`${baseUrl}/api/v1/reviewer-registration/${sessionId}/complete-step`, {
        method: 'POST',
        headers: nextIpHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ step: 'nda' }),
      });
      assert.equal(ndaBeforeMcq.status, 400);
    });

    it('enforces prerequisite steps on /mcqs/submit (403), grades server-side, and ignores forged mcqScore on register-reviewer', async () => {
      const startRes = await fetch(`${baseUrl}/api/v1/reviewer-registration/start-session`, {
        method: 'POST',
        headers: nextIpHeaders(),
      });
      const { sessionId } = await startRes.json();

      // Issue questions for the session
      const mcqRes = await fetch(`${baseUrl}/api/v1/mcqs/random?sessionId=${sessionId}`, {
        headers: nextIpHeaders(),
      });
      const { data: questions } = await mcqRes.json();

      // Known standard answer indices for std_mcq_0..9: [1,1,1,1,1,0,0,1,0,0]
      const knownCorrect = {
        std_mcq_0: 1, std_mcq_1: 1, std_mcq_2: 1, std_mcq_3: 1, std_mcq_4: 1,
        std_mcq_5: 0, std_mcq_6: 0, std_mcq_7: 1, std_mcq_8: 0, std_mcq_9: 0,
      };
      const answers9of10 = questions.map((q, idx) => ({
        questionId: q._id,
        selectedOption: idx === 0 ? 0 : knownCorrect[q._id], // 9 correct, 1 wrong -> score 9
      }));

      // Prerequisite steps missing -> 403
      const earlySubmit = await fetch(`${baseUrl}/api/v1/mcqs/submit`, {
        method: 'POST',
        headers: nextIpHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ sessionId, answers: answers9of10 }),
      });
      assert.equal(earlySubmit.status, 403);

      // Complete prerequisite steps in order
      for (const step of ['whoIsReviewer', 'qualifications', 'conditions', 'trainingVideo']) {
        await fetch(`${baseUrl}/api/v1/reviewer-registration/${sessionId}/complete-step`, {
          method: 'POST',
          headers: nextIpHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({ step }),
        });
      }

      // First submit failing answers (0/10) -> passed=false, score=0
      const failAnswers = questions.map((q) => ({
        questionId: q._id,
        selectedOption: (knownCorrect[q._id] + 1) % 4,
      }));
      const failRes = await fetch(`${baseUrl}/api/v1/mcqs/submit`, {
        method: 'POST',
        headers: nextIpHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ sessionId, answers: failAnswers }),
      });
      const failBody = await failRes.json();
      assert.equal(failRes.status, 200);
      assert.equal(failBody.data.score, 0);
      assert.equal(failBody.data.passed, false);

      // Attempting register-reviewer with forged mcqScore=10 while session failed -> 400
      const forgedForm = new FormData();
      for (const [k, v] of Object.entries({
        firstName: 'Amal',
        lastName: 'Perera',
        designation: 'Senior Researcher',
        institution: 'UOM',
        mobile: '+94771234567',
        email: 'amal.reviewer@nirdc.gov.lk',
        country: 'Sri Lanka',
        password: 'StrongPass@123',
        confirmPassword: 'StrongPass@123',
        areasOfExpertise: JSON.stringify(['Energy']),
        sessionId,
        mcqScore: '10',
      })) {
        forgedForm.append(k, v);
      }
      forgedForm.append('cv', new Blob([VALID_PDF_BYTES], { type: 'application/pdf' }), 'cv.pdf');

      const blockedReg = await fetch(`${baseUrl}/api/v1/users/register-reviewer`, {
        method: 'POST',
        headers: nextIpHeaders(),
        body: forgedForm,
      });
      assert.equal(blockedReg.status, 400);

      // Now submit 9/10 passing answers -> score 9, passed true
      const passRes = await fetch(`${baseUrl}/api/v1/mcqs/submit`, {
        method: 'POST',
        headers: nextIpHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ sessionId, answers: answers9of10 }),
      });
      const passBody = await passRes.json();
      assert.equal(passRes.status, 200);
      assert.equal(passBody.data.score, 9);
      assert.equal(passBody.data.passed, true);

      // Complete NDA step
      const ndaRes = await fetch(`${baseUrl}/api/v1/reviewer-registration/${sessionId}/complete-step`, {
        method: 'POST',
        headers: nextIpHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ step: 'nda' }),
      });
      assert.equal(ndaRes.status, 200);

      // Submit registration with forged mcqScore=10; backend must persist session's score (9)
      const validForm = new FormData();
      for (const [k, v] of Object.entries({
        firstName: 'Amal',
        lastName: 'Perera',
        designation: 'Senior Researcher',
        institution: 'UOM',
        mobile: '+94771234567',
        email: 'amal.reviewer@nirdc.gov.lk',
        country: 'Sri Lanka',
        password: 'StrongPass@123',
        confirmPassword: 'StrongPass@123',
        areasOfExpertise: JSON.stringify(['Energy']),
        sessionId,
        mcqScore: '10',
      })) {
        validForm.append(k, v);
      }
      validForm.append('cv', new Blob([VALID_PDF_BYTES], { type: 'application/pdf' }), 'cv.pdf');

      const regRes = await fetch(`${baseUrl}/api/v1/users/register-reviewer`, {
        method: 'POST',
        headers: nextIpHeaders(),
        body: validForm,
      });
      assert.equal(regRes.status, 201);
      assert.equal(savedUsers.length >= 1, true);
      assert.equal(savedUsers[0].mcqScore, 9, 'Server must use session.mcqScore (9), ignoring forged body mcqScore (10)');
      assert.equal(deletedSessions.includes(sessionId), true);
    });
  });

  // -------------------------------------------------------------------------
  // 2. REVIEWER IDOR on V2 Endpoints
  // -------------------------------------------------------------------------
  describe('2. REVIEWER IDOR on V2 Endpoints', () => {
    const v2Mounts = [
      '/api/v2/commercialization-applications',
      '/api/v2/research-commercialization-applications',
      '/api/v2/investor-matching-applications',
      '/api/v2/rnd-applications',
      '/api/v2/problem-solving-applications',
    ];

    for (const mount of v2Mounts) {
      it(`blocks unassigned REVIEWER (403) and allows assigned REVIEWER (200) on ${mount}`, async () => {
        const appId = new mongoose.Types.ObjectId().toString();
        const ownerId = new mongoose.Types.ObjectId().toString();
        const assignedReviewerId = new mongoose.Types.ObjectId().toString();
        const unassignedReviewerId = new mongoose.Types.ObjectId().toString();

        v2DocsById.set(appId, {
          _id: appId,
          userId: { _id: ownerId, email: 'owner@nirdc.gov.lk' },
          isOpenedByAdmin: false,
          async save() { return this; },
        });
        assignmentsStore.push({
          _id: new mongoose.Types.ObjectId().toString(),
          proposalId: appId,
          reviewerId: assignedReviewerId,
        });

        const unassignedToken = makeToken({ id: unassignedReviewerId, role: 'REVIEWER', email: 'other@nirdc.gov.lk' });
        const assignedToken = makeToken({ id: assignedReviewerId, role: 'REVIEWER', email: 'assigned@nirdc.gov.lk' });

        const res403 = await fetch(`${baseUrl}${mount}/get-by-id/${appId}`, {
          headers: { Authorization: `Bearer ${unassignedToken}` },
        });
        assert.equal(res403.status, 403);

        const res200 = await fetch(`${baseUrl}${mount}/get-by-id/${appId}`, {
          headers: { Authorization: `Bearer ${assignedToken}` },
        });
        assert.equal(res200.status, 200);
      });
    }
  });

  // -------------------------------------------------------------------------
  // 3. /api/v1/users/me activeState
  // -------------------------------------------------------------------------
  describe('3. /api/v1/users/me activeState Check', () => {
    it('returns 200 when activeState is true and 401 when activeState is false', async () => {
      const userId = new mongoose.Types.ObjectId();
      const userDoc = {
        _id: userId,
        email: 'active-check@nirdc.gov.lk',
        userName: 'Active Check',
        role: 'USER',
        activeState: true,
        mustChangePassword: false,
      };
      usersStore.push(userDoc);
      const token = makeToken({ id: String(userId), role: 'USER', email: userDoc.email });

      const okRes = await fetch(`${baseUrl}/api/v1/users/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      assert.equal(okRes.status, 200);

      userDoc.activeState = false;
      const inactiveRes = await fetch(`${baseUrl}/api/v1/users/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      assert.equal(inactiveRes.status, 401);
    });
  });

  // -------------------------------------------------------------------------
  // 4. ReDoS & Regex Escaping
  // -------------------------------------------------------------------------
  describe('4. ReDoS & Regex Escaping', () => {
    it('escapes regex metacharacters in DownloadController.getAllDownloads without ReDoS', async () => {
      await cacheService.clearPattern('downloads_*');
      const payload = '((((((a+)+)+)+)+)+$';
      const start = performance.now();
      const res = await fetch(`${baseUrl}/api/v1/downloads?search=${encodeURIComponent(payload)}`);
      const elapsed = performance.now() - start;

      assert.equal(res.status, 200);
      assert(elapsed < 50, `Expected < 50ms, took ${elapsed.toFixed(2)}ms`);
      assert.equal(downloadsFindFilters.length, 1);
      const regex = downloadsFindFilters[0].$or[0]['title.en'];
      assert(regex instanceof RegExp);
      assert.equal(regex.test(payload), true, 'Escaped regex must match literal input');
      assert.equal(regex.test('aaaaaaX'), false, 'Escaped regex must not act as nested quantifiers');
    });

    it('escapes and length-bounds search in CommercializationApplicationController.getAllCommercializationApplications', async () => {
      const longEvilSearch = 'a.*+?(b|c)[0-9]$' + 'x'.repeat(200);
      let statusCode;
      const mockReq = { query: { search: longEvilSearch, page: '1', limit: '10' } };
      const mockRes = {
        status(code) { statusCode = code; return this; },
        json(body) { return body; },
      };

      const start = performance.now();
      await CommercializationApplicationController.getAllCommercializationApplications(mockReq, mockRes);
      const elapsed = performance.now() - start;

      assert.equal(statusCode, 200);
      assert(elapsed < 50, `Expected < 50ms, took ${elapsed.toFixed(2)}ms`);
      assert.equal(commFindQueries.length, 1);
      const regexPattern = commFindQueries[0].$or[0].applicationId.$regex;
      assert(regexPattern.startsWith('a\\.\\*\\+\\?\\(b\\|c\\)\\[0-9\\]\\$'), 'Metacharacters must be escaped');
    });

    it('escapes metacharacters in CacheService.clearPattern while preserving wildcard *', async () => {
      await cacheService.set('downloads_a.b', { ok: 1 }, 60);
      await cacheService.set('downloads_axb', { ok: 2 }, 60);

      await cacheService.clearPattern('downloads_a.b*');

      assert.equal(await cacheService.get('downloads_a.b'), null);
      assert.deepEqual(await cacheService.get('downloads_axb'), { ok: 2 });
      await cacheService.del('downloads_axb');
    });

    it('handles 50,000-char inputs in SlugUtil.slugify and RndApplicationV2Schema email regex in < 50ms', () => {
      const slugInput = 'a' + '-'.repeat(50000) + '!';
      const t0 = performance.now();
      const slugOut = SlugUtil.slugify(slugInput);
      const slugMs = performance.now() - t0;
      assert.equal(slugOut, 'a');
      assert(slugMs < 50, `SlugUtil.slugify took ${slugMs.toFixed(2)}ms`);

      const onlyDashes = '-'.repeat(50000);
      const t1 = performance.now();
      assert.equal(SlugUtil.slugify(onlyDashes), '');
      assert(performance.now() - t1 < 50);

      const evilEmail = 'a'.repeat(50000) + '@';
      const invalidDoc = new RndApplicationV2({
        userId: new mongoose.Types.ObjectId(),
        applicationId: 'RND-REDOS-1',
        projectDetails: { projectCategory: 'CATEGORY_01' },
        personnel: { principalInvestigator: { email: evilEmail } },
        financialSummary: { totalEstimatedCost: 100, requestedFundNIRDC: 50 },
      });

      const t2 = performance.now();
      const err = invalidDoc.validateSync();
      const emailMs = performance.now() - t2;
      assert(err && err.errors['personnel.principalInvestigator.email'], 'Evil email must fail validation');
      assert(emailMs < 50, `RndApplicationV2Schema email regex took ${emailMs.toFixed(2)}ms`);
    });
  });

  // -------------------------------------------------------------------------
  // 5. Email HTML Escaping & user.fullName
  // -------------------------------------------------------------------------
  describe('5. Email HTML Escaping & user.fullName', () => {
    it('escapes HTML tags and quotes in EmailUtil.escapeHtml', () => {
      const escaped = EmailUtil.escapeHtml('<script>alert("xss")</script> & \'test\'');
      assert.equal(escaped, '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt; &amp; &#39;test&#39;');
    });

    it('renders escaped display names without undefined in sendPasswordResetEmail and sendProposalSubmissionDetailsEmail', async () => {
      const xssUser = {
        email: 'applicant@nirdc.gov.lk',
        firstName: '<img src=x onerror=alert(1)>',
        lastName: 'Bandara',
        mobile: '+94770001122',
      };

      await EmailUtil.sendPasswordResetEmail(xssUser, 'reset-tok-123');
      assert.equal(sentEmails.length, 1);
      const resetHtml = sentEmails[0].html;
      assert(!resetHtml.includes('<img src=x'), 'Raw HTML tag must be escaped');
      assert(!resetHtml.includes('undefined'), 'user.fullName undefined bug must not reappear');
      assert(resetHtml.includes('&lt;img src=x onerror=alert(1)&gt; Bandara'));

      await EmailUtil.sendProposalSubmissionDetailsEmail(xssUser, 'R&D <Script>', {
        applicationId: 'APP-<b>1</b>',
        projectTitle: '<script>evil()</script>',
      });
      assert.equal(sentEmails.length, 3); // user + admin
      for (const mail of sentEmails.slice(1)) {
        assert(!mail.html.includes('<script>evil()'), 'Proposal payload HTML must be escaped');
        assert(!mail.html.includes('<img src=x'), 'User name HTML must be escaped');
        assert(!mail.html.includes('undefined'), 'No undefined should appear in rendered name');
        assert(mail.html.includes('&lt;script&gt;evil()&lt;/script&gt;'));
      }
    });
  });

  // -------------------------------------------------------------------------
  // 6. Auth Enumeration, OTP Lockout & JWT Revocation
  // -------------------------------------------------------------------------
  describe('6. Auth Enumeration, OTP Lockout & JWT Revocation', () => {
    it('returns uniform 401 on signIn and uniform 200 on forgotPassword & resendOTP', async () => {
      const hashedPassword = await bcrypt.hash('StrongPass@123', 10);
      usersStore.push({
        _id: new mongoose.Types.ObjectId(),
        email: 'inactive@nirdc.gov.lk',
        userName: 'Inactive User',
        role: 'USER',
        password: hashedPassword,
        activeState: false,
        isVerified: true,
        async save() { return this; },
      });
      usersStore.push({
        _id: new mongoose.Types.ObjectId(),
        email: 'unverified@nirdc.gov.lk',
        userName: 'Unverified User',
        role: 'USER',
        password: hashedPassword,
        activeState: true,
        isVerified: false,
        async save() { return this; },
      });

      const signInCases = [
        { email: 'nonexistent@nirdc.gov.lk', password: 'StrongPass@123' },
        { email: 'inactive@nirdc.gov.lk', password: 'WrongPassword@1' },
        { email: 'inactive@nirdc.gov.lk', password: 'StrongPass@123' },
        { email: 'unverified@nirdc.gov.lk', password: 'StrongPass@123' },
      ];

      const signInPayloads = [];
      for (const creds of signInCases) {
        const res = await fetch(`${baseUrl}/api/v1/users/sign-in`, {
          method: 'POST',
          headers: nextIpHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify(creds),
        });
        assert.equal(res.status, 401);
        signInPayloads.push(await res.json());
      }
      for (const p of signInPayloads) {
        assert.deepEqual(p, {
          label: 'INVALID_CREDENTIALS',
          status: false,
          message: 'Invalid email or password.',
        });
      }

      // forgotPassword uniform 200
      const fpExisting = await fetch(`${baseUrl}/api/v1/users/forgot-password`, {
        method: 'POST',
        headers: nextIpHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ email: 'inactive@nirdc.gov.lk' }),
      });
      const fpMissing = await fetch(`${baseUrl}/api/v1/users/forgot-password`, {
        method: 'POST',
        headers: nextIpHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ email: 'does-not-exist@nirdc.gov.lk' }),
      });
      assert.equal(fpExisting.status, 200);
      assert.equal(fpMissing.status, 200);
      assert.deepEqual(await fpExisting.json(), await fpMissing.json());

      // resendOTP uniform 200
      const roExisting = await fetch(`${baseUrl}/api/v1/users/resend-otp`, {
        method: 'POST',
        headers: nextIpHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ email: 'unverified@nirdc.gov.lk' }),
      });
      const roVerified = await fetch(`${baseUrl}/api/v1/users/resend-otp`, {
        method: 'POST',
        headers: nextIpHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ email: 'inactive@nirdc.gov.lk' }),
      });
      const roMissing = await fetch(`${baseUrl}/api/v1/users/resend-otp`, {
        method: 'POST',
        headers: nextIpHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ email: 'missing@nirdc.gov.lk' }),
      });
      assert.equal(roExisting.status, 200);
      assert.equal(roVerified.status, 200);
      assert.equal(roMissing.status, 200);
      const roMissingBody = await roMissing.json();
      assert.deepEqual(await roExisting.json(), roMissingBody);
      assert.deepEqual(await roVerified.json(), roMissingBody);
    });

    it('locks out after 5 wrong OTP attempts with HTTP 429', async () => {
      const otpUser = {
        _id: new mongoose.Types.ObjectId(),
        email: 'otp-lockout@nirdc.gov.lk',
        emailOtp: '123456',
        emailOtpExpiry: new Date(Date.now() + 10 * 60 * 1000),
        emailOtpAttempts: 0,
        emailOtpLockedUntil: null,
        isVerified: false,
        activeState: false,
        async save() { return this; },
      };
      usersStore.push(otpUser);

      for (let attempt = 1; attempt <= 4; attempt++) {
        const res = await fetch(`${baseUrl}/api/v1/users/verify-email`, {
          method: 'POST',
          headers: nextIpHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({ email: otpUser.email, emailOtp: '000000' }),
        });
        assert.equal(res.status, 400, `Attempt ${attempt} should return 400`);
      }

      // 5th wrong OTP triggers lockout (429) and clears OTP
      const fifth = await fetch(`${baseUrl}/api/v1/users/verify-email`, {
        method: 'POST',
        headers: nextIpHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ email: otpUser.email, emailOtp: '000000' }),
      });
      assert.equal(fifth.status, 429);
      assert.equal(otpUser.emailOtp, null);
      assert(otpUser.emailOtpLockedUntil > new Date());

      // Locked account rejects even correct OTP shape with 429
      const sixth = await fetch(`${baseUrl}/api/v1/users/verify-email`, {
        method: 'POST',
        headers: nextIpHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ email: otpUser.email, emailOtp: '123456' }),
      });
      assert.equal(sixth.status, 429);
    });

    it('rejects weak passwords on changePassword (400), bumps tokenVersion, issues fresh cookie, and revokes prior JWTs (401)', async () => {
      process.env.FORCE_AUTH_DB_CHECK = 'true';

      const hashedPassword = await bcrypt.hash('OldStrong@123', 10);
      const userId = new mongoose.Types.ObjectId();
      const userDoc = {
        _id: userId,
        email: 'pw-rotate@nirdc.gov.lk',
        userName: 'PW Rotate',
        role: 'USER',
        password: hashedPassword,
        activeState: true,
        isVerified: true,
        mustChangePassword: true,
        tokenVersion: 0,
        passwordChangedAt: null,
        async save() { return this; },
      };
      usersStore.push(userDoc);

      // Sign in to obtain prior JWT cookie
      const signInRes = await fetch(`${baseUrl}/api/v1/users/sign-in`, {
        method: 'POST',
        headers: nextIpHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ email: userDoc.email, password: 'OldStrong@123' }),
      });
      assert.equal(signInRes.status, 200);
      const oldCookie = (signInRes.headers.get('set-cookie') || '').split(';')[0];

      // Weak password rejected -> 400
      const weakRes = await fetch(`${baseUrl}/api/v1/users/user/change-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: oldCookie },
        body: JSON.stringify({
          oldPassword: 'OldStrong@123',
          newPassword: 'weak',
          confirmNewPassword: 'weak',
        }),
      });
      assert.equal(weakRes.status, 400);

      // Strong password succeeds -> 200, increments tokenVersion, sets refreshed cookie
      const changeRes = await fetch(`${baseUrl}/api/v1/users/user/change-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: oldCookie },
        body: JSON.stringify({
          oldPassword: 'OldStrong@123',
          newPassword: 'NewStrong@456',
          confirmNewPassword: 'NewStrong@456',
        }),
      });
      assert.equal(changeRes.status, 200);
      assert.equal(userDoc.tokenVersion, 1);
      assert(userDoc.passwordChangedAt instanceof Date);

      const newCookie = (changeRes.headers.get('set-cookie') || '').split(';')[0];
      assert(newCookie.startsWith(`${AUTH_COOKIE_NAME}=`), 'Must issue refreshed auth cookie');
      assert.notEqual(newCookie, oldCookie);

      // Old JWT must now be rejected by AuthMiddleware (401)
      const oldMeRes = await fetch(`${baseUrl}/api/v1/users/me`, {
        headers: { Cookie: oldCookie },
      });
      assert.equal(oldMeRes.status, 401);

      // Refreshed JWT must succeed (200)
      const newMeRes = await fetch(`${baseUrl}/api/v1/users/me`, {
        headers: { Cookie: newCookie },
      });
      assert.equal(newMeRes.status, 200);
    });
  });

  // -------------------------------------------------------------------------
  // 7. fileUrl https: validation (DownloadController)
  // -------------------------------------------------------------------------
  describe('7. fileUrl https: Validation', () => {
    it('rejects javascript: and http: fileUrls with 400 and accepts https:', async () => {
      const adminToken = makeToken({ id: new mongoose.Types.ObjectId().toString(), role: 'ADMIN', email: 'admin@nirdc.gov.lk' });

      for (const badUrl of ['javascript:alert(1)', 'http://insecure.example/file.pdf']) {
        const res = await fetch(`${baseUrl}/api/v1/downloads`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
          body: JSON.stringify({ title: { en: 'Test' }, fileUrl: badUrl }),
        });
        assert.equal(res.status, 400, `Expected 400 for ${badUrl}`);

        const putId = new mongoose.Types.ObjectId().toString();
        const putRes = await fetch(`${baseUrl}/api/v1/downloads/${putId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
          body: JSON.stringify({ fileUrl: badUrl }),
        });
        assert.equal(putRes.status, 400, `Expected 400 on PUT for ${badUrl}`);
      }

      const okRes = await fetch(`${baseUrl}/api/v1/downloads`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
        body: JSON.stringify({ title: { en: 'Valid Doc' }, fileUrl: 'https://nirdc.gov.lk/docs/guide.pdf' }),
      });
      assert.equal(okRes.status, 201);
    });
  });

  // -------------------------------------------------------------------------
  // 8. DELETE Routes (HomePageDetailsRoute.js)
  // -------------------------------------------------------------------------
  describe('8. DELETE Routes on HomePageDetailsRoute', () => {
    it('returns 404 on GET delete routes and 200 on DELETE routes', async () => {
      const adminToken = makeToken({ id: new mongoose.Types.ObjectId().toString(), role: 'ADMIN', email: 'admin@nirdc.gov.lk' });
      const bannerUrl = 'https://nirdc-test-bucket.s3.ap-southeast-1.amazonaws.com/investor-application-resource/banner.jpg';
      const aboutUrl = 'https://nirdc-test-bucket.s3.ap-southeast-1.amazonaws.com/investor-application-resource/aboutus.jpg';

      homePageDoc = {
        firstBannerImages: [bannerUrl],
        aboutUsSectionImages: [aboutUrl],
        async save() { return this; },
      };

      const getBannerDel = await fetch(`${baseUrl}/api/v1/home-page-details/delete/${encodeURIComponent(bannerUrl)}`, {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      assert.equal(getBannerDel.status, 404);

      const getAboutDel = await fetch(`${baseUrl}/api/v1/home-page-details/about-us/delete/${encodeURIComponent(aboutUrl)}`, {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      assert.equal(getAboutDel.status, 404);

      const delBanner = await fetch(`${baseUrl}/api/v1/home-page-details/delete/${encodeURIComponent(bannerUrl)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      assert.equal(delBanner.status, 200);
      assert.deepEqual(homePageDoc.firstBannerImages, []);

      const delAbout = await fetch(`${baseUrl}/api/v1/home-page-details/about-us/delete/${encodeURIComponent(aboutUrl)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      assert.equal(delAbout.status, 200);
      assert.deepEqual(homePageDoc.aboutUsSectionImages, []);
    });
  });

  // -------------------------------------------------------------------------
  // 9. CORS 403 & Origin Enforcement (backend/index.js + ErrorHandlerMiddleware)
  // -------------------------------------------------------------------------
  describe('9. CORS 403 & Origin Enforcement', () => {
    async function probeAppCors(envOverrides, requests) {
      const script = `
        const http = require('node:http');
        const app = require('./index');
        const server = http.createServer(app);
        server.listen(0, '127.0.0.1', async () => {
          const base = 'http://127.0.0.1:' + server.address().port;
          const results = [];
          try {
            const reqs = JSON.parse(process.env.TEST_REQUESTS);
            for (const r of reqs) {
              const res = await fetch(base + '/health', { headers: r.origin ? { Origin: r.origin } : {} });
              const body = await res.json();
              results.push({ origin: r.origin, status: res.status, body });
            }
            console.log(JSON.stringify(results));
          } finally {
            server.close(() => process.exit(0));
          }
        });
      `;
      const { stdout } = await execFileAsync(process.execPath, ['-e', script], {
        cwd: path.resolve(__dirname, '..'),
        env: {
          ...process.env,
          VERCEL: '1', // Prevent index.js from binding PORT or calling connectDB at startup
          TEST_REQUESTS: JSON.stringify(requests),
          ...envOverrides,
        },
        timeout: 15000,
      });
      return JSON.parse(stdout.trim().split('\n').pop());
    }

    it('returns HTTP 403 (not 500) for disallowed Origins and rejects localhost in production', async () => {
      const prodResults = await probeAppCors(
        {
          NODE_ENV: 'production',
          FRONTEND_URL: 'https://nirdc.gov.lk',
          ALLOWED_ORIGINS: '',
        },
        [
          { origin: 'https://evil.example' },
          { origin: 'http://localhost:5173' },
          { origin: 'https://nirdc.gov.lk' },
        ]
      );

      assert.equal(prodResults[0].status, 403);
      assert.equal(prodResults[0].body.label, 'CORS_FORBIDDEN');
      assert.equal(prodResults[1].status, 403, 'localhost must be rejected when NODE_ENV=production');
      assert.equal(prodResults[2].status, 200);
      assert.equal(prodResults[2].body.status, 'ok');

      const devResults = await probeAppCors(
        {
          NODE_ENV: 'test',
          FRONTEND_URL: 'https://nirdc.gov.lk',
        },
        [
          { origin: 'https://evil.example' },
          { origin: 'http://localhost:5173' },
        ]
      );
      assert.equal(devResults[0].status, 403);
      assert.equal(devResults[1].status, 200);
    });
  });

  // -------------------------------------------------------------------------
  // 10. ReviewAssignment, ApplicationV2Service.remove S3 cleanup & Inquiry bounds
  // -------------------------------------------------------------------------
  describe('10. ReviewAssignment, V2 Delete S3 Cleanup & Inquiry Bounds', () => {
    it('rejects out-of-range marks (400) and COMPLETED overwrites (409) in ReviewAssignmentController.submitReview', async () => {
      const reviewerId = new mongoose.Types.ObjectId().toString();
      const assignmentId = new mongoose.Types.ObjectId().toString();
      const reviewerToken = makeToken({ id: reviewerId, role: 'REVIEWER', email: 'rev@nirdc.gov.lk' });

      const assignmentDoc = {
        _id: assignmentId,
        proposalId: new mongoose.Types.ObjectId().toString(),
        reviewerId,
        status: 'PENDING',
        marks: null,
        comment: '',
        async save() { return this; },
      };
      assignmentsStore.push(assignmentDoc);

      for (const badMarks of [-1, 101, '80']) {
        const res = await fetch(`${baseUrl}/api/v1/review-assignments/${assignmentId}/submit`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${reviewerToken}` },
          body: JSON.stringify({ marks: badMarks, comment: 'Valid review comment' }),
        });
        assert.equal(res.status, 400, `Expected 400 for marks=${badMarks}`);
      }

      const okRes = await fetch(`${baseUrl}/api/v1/review-assignments/${assignmentId}/submit`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${reviewerToken}` },
        body: JSON.stringify({ marks: 88, comment: 'Strong technical feasibility.' }),
      });
      assert.equal(okRes.status, 200);
      assert.equal(assignmentDoc.status, 'COMPLETED');

      const overwriteRes = await fetch(`${baseUrl}/api/v1/review-assignments/${assignmentId}/submit`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${reviewerToken}` },
        body: JSON.stringify({ marks: 95, comment: 'Attempting overwrite' }),
      });
      assert.equal(overwriteRes.status, 409);
    });

    it('deletes associated S3 keys when ApplicationV2Service.remove deletes an application', async () => {
      const appId = new mongoose.Types.ObjectId().toString();
      const adminToken = makeToken({ id: new mongoose.Types.ObjectId().toString(), role: 'ADMIN', email: 'admin@nirdc.gov.lk' });

      const key1 = 'research-commercialization-application-v2-resource/u1/doc1.pdf';
      const key2 = 'research-commercialization-application-v2-resource/u1/doc2.pdf';
      const docObj = {
        _id: appId,
        technicalEvaluationDocuments: {
          detailedRDInnovationDescription: {
            isProvided: true,
            fileUrl: `https://nirdc-test-bucket.s3.ap-southeast-1.amazonaws.com/${key1}`,
          },
        },
        requiredDocuments: [
          { fileUrl: `https://nirdc-test-bucket.s3.ap-southeast-1.amazonaws.com/${key2}` },
        ],
        toObject() { return this; },
      };
      v2DocsById.set(appId, docObj);

      const delRes = await fetch(`${baseUrl}/api/v2/research-commercialization-applications/admin/delete/${appId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      assert.equal(delRes.status, 200);

      const deleteCommands = s3Commands.filter((c) => c.name === 'DeleteObjectCommand');
      assert.equal(deleteCommands.length, 2);
      const deletedKeys = deleteCommands.map((c) => c.input.Key).sort();
      assert.deepEqual(deletedKeys, [key1, key2].sort());
      assert.equal(v2DocsById.has(appId), false);
    });

    it('enforces length bounds on InquiryController.createInquiry (400)', async () => {
      const tooLongMsg = await fetch(`${baseUrl}/api/v1/inquiries`, {
        method: 'POST',
        headers: nextIpHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          name: 'Citizen Name',
          email: 'citizen@example.lk',
          subject: 'Inquiry Subject',
          message: 'a'.repeat(5001),
        }),
      });
      assert.equal(tooLongMsg.status, 400);

      const tooLongName = await fetch(`${baseUrl}/api/v1/inquiries`, {
        method: 'POST',
        headers: nextIpHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          name: 'n'.repeat(121),
          email: 'citizen@example.lk',
          subject: 'Inquiry Subject',
          message: 'Valid message body.',
        }),
      });
      assert.equal(tooLongName.status, 400);

      const okRes = await fetch(`${baseUrl}/api/v1/inquiries`, {
        method: 'POST',
        headers: nextIpHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          name: 'Citizen Name',
          email: 'citizen@example.lk',
          subject: 'Inquiry Subject',
          message: 'Valid inquiry message.',
        }),
      });
      assert.equal(okRes.status, 201);
    });
  });
});
