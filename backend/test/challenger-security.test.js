const { describe, it, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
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

process.env.SECRET_KEY = process.env.SECRET_KEY || 'test-challenger-security-secret-key';

const FileUploadAwsUtil = require('../utils/FileUploadAwsUtil');
const EmailUtil = require('../utils/EmailUtil');
const SlugUtil = require('../utils/SlugUtil');
const cacheService = require('../services/CacheService');

const Mcq = require('../schemas/McqSchema');
const ReviewerRegistrationSession = require('../schemas/ReviewerRegistrationSessionSchema');
const McqRoute = require('../routes/McqRoute');
const reviewerRegistrationRoutes = require('../routes/reviewerRegistrationRoutes');
const UserSchema = require('../schemas/UserSchema');
const UserRoute = require('../routes/UserRoute');
const ReviewAssignment = require('../schemas/ReviewAssignmentSchema');
const ReviewAssignmentController = require('../controllers/ReviewAssignmentController');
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
const DownloadController = require('../controllers/DownloadController');
const DownloadRoute = require('../routes/DownloadRoute');
const HomePageDetailsSchema = require('../schemas/HomePageDetailsSchema');
const HomePageDetailsRoute = require('../routes/HomePageDetailsRoute');
const errorHandler = require('../middleware/ErrorHandlerMiddleware');

const VALID_PDF_BYTES = Buffer.from('%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\n%%EOF');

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

let ipCounter = 1;
function nextIpHeaders(extra = {}) {
  ipCounter += 1;
  return { 'X-Forwarded-For': `10.66.${Math.floor(ipCounter / 250)}.${ipCounter % 250}`, ...extra };
}

describe('Gate 2 Challenger Security & Boundary Probes', () => {
  let server;
  let baseUrl;
  let prevAwsBucket;
  let prevAwsRegion;
  let prevForceDbCheck;
  let prevAdminEmail;

  let sentEmails = [];
  let sessionsById = new Map();
  let usersStore = [];
  let assignmentsStore = [];
  let v2DocsById = new Map();
  let dbMcqs = [];
  let downloadsFindFilters = [];
  let commFindQueries = [];
  let homePageDoc = null;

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

    originals.s3Send = FileUploadAwsUtil.s3Client.send;
    FileUploadAwsUtil.s3Client.send = async () => ({});

    mailProto = Object.getPrototypeOf(nodemailer.createTransport({ jsonTransport: true }));
    originals.sendMail = mailProto.sendMail;
    mailProto.sendMail = async function mockedSendMail(mailOptions) {
      sentEmails.push(mailOptions);
      return { messageId: 'mock-msg-id' };
    };

    originals.McqAggregate = Mcq.aggregate;
    originals.McqFind = Mcq.find;
    originals.SessionFindOne = ReviewerRegistrationSession.findOne;
    originals.SessionDeleteOne = ReviewerRegistrationSession.deleteOne;
    originals.SessionSave = ReviewerRegistrationSession.prototype.save;
    originals.UserFindOne = UserSchema.findOne;
    originals.UserFindById = UserSchema.findById;
    originals.UserUpdateOne = UserSchema.updateOne;
    originals.UserDeleteOne = UserSchema.deleteOne;
    originals.UserSave = UserSchema.prototype.save;
    originals.StartSession = mongoose.connection.startSession;
    originals.ReviewFindOne = ReviewAssignment.findOne;
    originals.DownloadFind = DownloadSchema.find;
    originals.DownloadSave = DownloadSchema.prototype.save;
    originals.DownloadFindByIdAndUpdate = DownloadSchema.findByIdAndUpdate;
    originals.CommFind = CommercializationApplication.find;
    originals.CommCount = CommercializationApplication.countDocuments;
    originals.HomeFindOne = HomePageDetailsSchema.findOne;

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
    }));

    Mcq.aggregate = async () => dbMcqs;
    Mcq.find = () => asQuery(dbMcqs);

    ReviewerRegistrationSession.findOne = async ({ sessionId }) => sessionsById.get(sessionId) || null;
    ReviewerRegistrationSession.deleteOne = async ({ sessionId }) => {
      sessionsById.delete(sessionId);
      return { deletedCount: 1 };
    };
    ReviewerRegistrationSession.prototype.save = async function mockedSessionSave() {
      sessionsById.set(this.sessionId, this);
      return this;
    };

    UserSchema.findOne = (query) => {
      const match = usersStore.find((u) => {
        if (query._id !== undefined && String(u._id) !== String(query._id)) return false;
        if (query.email !== undefined && u.email !== query.email) return false;
        if (query.passwordResetToken !== undefined && u.passwordResetToken !== query.passwordResetToken) return false;
        if (query.mobile !== undefined && u.mobile !== query.mobile) return false;
        return true;
      }) || null;
      return asQuery(match);
    };
    UserSchema.findById = (id) => asQuery(usersStore.find((u) => String(u._id) === String(id)) || null);
    UserSchema.updateOne = async ({ _id }, update) => {
      const u = usersStore.find((x) => String(x._id) === String(_id));
      if (!u) return { modifiedCount: 0 };
      if (update?.$set) Object.assign(u, update.$set);
      if (update?.$inc) for (const [k, v] of Object.entries(update.$inc)) u[k] = (u[k] || 0) + v;
      return { modifiedCount: 1 };
    };
    UserSchema.deleteOne = async ({ _id }) => {
      const idx = usersStore.findIndex((x) => String(x._id) === String(_id));
      if (idx === -1) return { deletedCount: 0 };
      usersStore.splice(idx, 1);
      return { deletedCount: 1 };
    };
    UserSchema.prototype.save = async function mockedUserSave() {
      usersStore.push(this);
      return this;
    };
    mongoose.connection.startSession = async () => ({
      startTransaction() {},
      async commitTransaction() {},
      async abortTransaction() {},
      async endSession() {},
    });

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
    }

    DownloadSchema.find = (filter) => {
      downloadsFindFilters.push(filter);
      return asQuery([]);
    };
    DownloadSchema.prototype.save = async function mockedDownloadSave() {
      const validationError = this.validateSync();
      if (validationError) throw validationError;
      return this;
    };
    DownloadSchema.findByIdAndUpdate = (id) => asQuery({ _id: id, downloadCount: 1 });

    CommercializationApplication.find = (q) => { commFindQueries.push(q); return asQuery([]); };
    CommercializationApplication.countDocuments = async () => 0;
    HomePageDetailsSchema.findOne = async () => homePageDoc;

    const app = express();
    app.set('trust proxy', 1);
    app.use(bodyParser.json({ limit: '2mb' }));
    app.use(bodyParser.urlencoded({ extended: false, limit: '2mb' }));
    app.use(fileUpload({ useTempFiles: true, tempFileDir: os.tmpdir() }));

    app.use('/api/v1', McqRoute);
    app.use('/api/v1/reviewer-registration', reviewerRegistrationRoutes);
    app.use('/api/v1/users', UserRoute);
    app.use('/api/v1/review-assignments', ReviewAssignmentRoute);
    app.use('/api/v1/downloads', DownloadRoute);
    app.use('/api/v1/home-page-details', HomePageDetailsRoute);
    app.use('/api/v2/commercialization-applications', CommercializationApplicationV2Route);
    app.use('/api/v2/research-commercialization-applications', ResearchCommercializationApplicationV2Route);
    app.use('/api/v2/investor-matching-applications', InvestorMatchingV2Route);
    app.use('/api/v2/rnd-applications', RndApplicationV2Route);
    app.use('/api/v2/problem-solving-applications', ProblemSolvingV2Route);
    app.use(errorHandler);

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
    UserSchema.updateOne = originals.UserUpdateOne;
    UserSchema.deleteOne = originals.UserDeleteOne;
    UserSchema.prototype.save = originals.UserSave;
    mongoose.connection.startSession = originals.StartSession;
    ReviewAssignment.findOne = originals.ReviewFindOne;
    DownloadSchema.find = originals.DownloadFind;
    DownloadSchema.prototype.save = originals.DownloadSave;
    DownloadSchema.findByIdAndUpdate = originals.DownloadFindByIdAndUpdate;
    CommercializationApplication.find = originals.CommFind;
    CommercializationApplication.countDocuments = originals.CommCount;
    HomePageDetailsSchema.findOne = originals.HomeFindOne;

    for (const entry of originals.v2Models) {
      entry.Model.findById = entry.findById;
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
    sessionsById.clear();
    usersStore = [];
    assignmentsStore = [];
    v2DocsById.clear();
    dbMcqs = [];
    downloadsFindFilters = [];
    commFindQueries = [];
    homePageDoc = null;
    delete process.env.FORCE_AUTH_DB_CHECK;
  });

  describe('1. Reviewer Assessment / Registration Bypass Probes', () => {
    it('rejects partial answers, duplicate questionIds, std_mcq_99, un-issued questionIds, and never leaks correctOptionIndex', async () => {
      const dbMcqId = new mongoose.Types.ObjectId();
      dbMcqs = [
        { _id: dbMcqId, questionText: 'DB Q1', options: ['A', 'B', 'C', 'D'], correctOptionIndex: 2 },
      ];

      const startRes = await fetch(`${baseUrl}/api/v1/reviewer-registration/start-session`, {
        method: 'POST',
        headers: nextIpHeaders(),
      });
      assert.equal(startRes.status, 201);
      const { sessionId } = await startRes.json();

      const mcqRes = await fetch(`${baseUrl}/api/v1/mcqs/random?sessionId=${sessionId}`, {
        headers: nextIpHeaders(),
      });
      const mcqBody = await mcqRes.json();
      assert.equal(mcqRes.status, 200);
      assert.equal(mcqBody.data.length, 10);
      for (const q of mcqBody.data) {
        assert.equal('correctOptionIndex' in q, false);
        assert.equal(q.correctOptionIndex, undefined);
      }

      for (const step of ['whoIsReviewer', 'qualifications', 'conditions', 'trainingVideo']) {
        const stepRes = await fetch(`${baseUrl}/api/v1/reviewer-registration/${sessionId}/complete-step`, {
          method: 'POST',
          headers: nextIpHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({ step }),
        });
        assert.equal(stepRes.status, 200);
      }

      // Partial answers (5 of 10)
      const partialRes = await fetch(`${baseUrl}/api/v1/mcqs/submit`, {
        method: 'POST',
        headers: nextIpHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          sessionId,
          answers: mcqBody.data.slice(0, 5).map((q) => ({ questionId: q._id, selectedOption: 0 })),
        }),
      });
      assert.equal(partialRes.status, 400);

      // Duplicate questionIds
      const dupRes = await fetch(`${baseUrl}/api/v1/mcqs/submit`, {
        method: 'POST',
        headers: nextIpHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          sessionId,
          answers: Array.from({ length: 10 }, () => ({ questionId: mcqBody.data[0]._id, selectedOption: 0 })),
        }),
      });
      assert.equal(dupRes.status, 400);

      // std_mcq_99
      const std99Res = await fetch(`${baseUrl}/api/v1/mcqs/submit`, {
        method: 'POST',
        headers: nextIpHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          sessionId,
          answers: mcqBody.data.map((q, i) => ({ questionId: i === 0 ? 'std_mcq_99' : q._id, selectedOption: 0 })),
        }),
      });
      assert.equal(std99Res.status, 400);

      // Un-issued questionId (std_mcq_9 was not issued because DB Q1 took a slot)
      const unissuedRes = await fetch(`${baseUrl}/api/v1/mcqs/submit`, {
        method: 'POST',
        headers: nextIpHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          sessionId,
          answers: mcqBody.data.map((q, i) => ({ questionId: i === 0 ? 'std_mcq_9' : q._id, selectedOption: 0 })),
        }),
      });
      assert.equal(unissuedRes.status, 400);
    });

    it('rejects out-of-order steps, complete-step mcq, and forged fields in registerReviewer', async () => {
      const startRes = await fetch(`${baseUrl}/api/v1/reviewer-registration/start-session`, {
        method: 'POST',
        headers: nextIpHeaders(),
      });
      const { sessionId } = await startRes.json();

      const oooRes = await fetch(`${baseUrl}/api/v1/reviewer-registration/${sessionId}/complete-step`, {
        method: 'POST',
        headers: nextIpHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ step: 'trainingVideo' }),
      });
      assert.equal(oooRes.status, 400);

      const mcqStepRes = await fetch(`${baseUrl}/api/v1/reviewer-registration/${sessionId}/complete-step`, {
        method: 'POST',
        headers: nextIpHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ step: 'mcq' }),
      });
      assert.equal(mcqStepRes.status, 403);

      const mcqRes = await fetch(`${baseUrl}/api/v1/mcqs/random?sessionId=${sessionId}`, { headers: nextIpHeaders() });
      const { data: questions } = await mcqRes.json();
      for (const step of ['whoIsReviewer', 'qualifications', 'conditions', 'trainingVideo']) {
        await fetch(`${baseUrl}/api/v1/reviewer-registration/${sessionId}/complete-step`, {
          method: 'POST',
          headers: nextIpHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({ step }),
        });
      }

      const correctIdx = { std_mcq_0: 1, std_mcq_1: 1, std_mcq_2: 1, std_mcq_3: 1, std_mcq_4: 1, std_mcq_5: 0, std_mcq_6: 0, std_mcq_7: 1, std_mcq_8: 0, std_mcq_9: 0 };
      const answers8of10 = questions.map((q, idx) => ({
        questionId: q._id,
        selectedOption: idx < 2 ? (correctIdx[q._id] + 1) % 4 : correctIdx[q._id],
      }));
      const subRes = await fetch(`${baseUrl}/api/v1/mcqs/submit`, {
        method: 'POST',
        headers: nextIpHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ sessionId, answers: answers8of10 }),
      });
      assert.equal(subRes.status, 200);

      const ndaRes = await fetch(`${baseUrl}/api/v1/reviewer-registration/${sessionId}/complete-step`, {
        method: 'POST',
        headers: nextIpHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ step: 'nda' }),
      });
      assert.equal(ndaRes.status, 200);

      const form = new FormData();
      for (const [k, v] of Object.entries({
        firstName: 'Challenger', lastName: 'Reviewer', designation: 'Prof', institution: 'UOC',
        mobile: '+94771112233', email: 'challenger.rev@nirdc.gov.lk', country: 'Sri Lanka',
        password: 'StrongPass@123', confirmPassword: 'StrongPass@123',
        areasOfExpertise: JSON.stringify(['AI']), sessionId,
        mcqScore: '10', agreedToGuidelines: 'false', videoCompleted: 'false',
        reviewerStatus: 'APPROVED', role: 'SUPER_ADMIN',
      })) form.append(k, v);
      form.append('cv', new Blob([VALID_PDF_BYTES], { type: 'application/pdf' }), 'cv.pdf');

      const regRes = await fetch(`${baseUrl}/api/v1/users/register-reviewer`, {
        method: 'POST',
        headers: nextIpHeaders(),
        body: form,
      });
      assert.equal(regRes.status, 201);
      const created = usersStore.find((u) => u.email === 'challenger.rev@nirdc.gov.lk');
      assert.equal(created.mcqScore, 8);
      assert.equal(created.agreedToGuidelines, true);
      assert.equal(created.videoCompleted, true);
      assert.equal(created.role, 'REVIEWER');
      assert.equal(created.reviewerStatus, 'PENDING');
    });
  });

  describe('2. IDOR, Auth Revocation & Privilege Escalation Probes', () => {
    it('does not mutate isOpenedByAdmin when assigned REVIEWER reads V2 application', async () => {
      const appId = new mongoose.Types.ObjectId().toString();
      const revId = new mongoose.Types.ObjectId().toString();
      const doc = { _id: appId, userId: new mongoose.Types.ObjectId().toString(), isOpenedByAdmin: false, async save() { return this; } };
      v2DocsById.set(appId, doc);
      assignmentsStore.push({ _id: new mongoose.Types.ObjectId().toString(), proposalId: appId, reviewerId: revId });
      const revTok = makeToken({ id: revId, role: 'REVIEWER', email: 'rev@nirdc.gov.lk' });

      const res = await fetch(`${baseUrl}/api/v2/rnd-applications/get-by-id/${appId}`, {
        headers: { Authorization: `Bearer ${revTok}` },
      });
      assert.equal(res.status, 200);
      assert.equal(doc.isOpenedByAdmin, false);
    });

    it('revokes legacy JWTs issued before passwordChangedAt and stale tokenVersion JWTs', async () => {
      process.env.FORCE_AUTH_DB_CHECK = 'true';
      const uId = new mongoose.Types.ObjectId();
      const uDoc = {
        _id: uId,
        email: 'revocation@nirdc.gov.lk',
        userName: 'Revocation User',
        role: 'USER',
        activeState: true,
        tokenVersion: 1,
        passwordChangedAt: new Date(Date.now() - 10_000),
      };
      usersStore.push(uDoc);

      const legacyOldTok = jwt.sign(
        { id: String(uId), role: 'USER', email: uDoc.email, iat: Math.floor(Date.now() / 1000) - 60 },
        process.env.SECRET_KEY,
        { algorithm: 'HS256', expiresIn: '1h' }
      );
      const staleVersionTok = makeToken({ id: String(uId), role: 'USER', email: uDoc.email, tokenVersion: 0 });

      const r1 = await fetch(`${baseUrl}/api/v1/users/me`, { headers: { Authorization: `Bearer ${legacyOldTok}` } });
      const r2 = await fetch(`${baseUrl}/api/v1/users/me`, { headers: { Authorization: `Bearer ${staleVersionTok}` } });
      assert.equal(r1.status, 401);
      assert.equal(r2.status, 401);
    });

    it('blocks ADMIN->SUPER_ADMIN/ADMIN updateUser/deleteUser and DIRECTOR->deleteUser privilege escalation', async () => {
      process.env.FORCE_AUTH_DB_CHECK = 'true';
      const admin1Id = new mongoose.Types.ObjectId();
      const admin2Id = new mongoose.Types.ObjectId();
      const superAdminId = new mongoose.Types.ObjectId();
      const dirId = new mongoose.Types.ObjectId();
      const userId = new mongoose.Types.ObjectId();
      const passHash = await bcrypt.hash('AdminPass@123', 10);

      usersStore.push(
        { _id: admin1Id, role: 'ADMIN', activeState: true, tokenVersion: 0, email: 'a1@nirdc.gov.lk', password: passHash },
        { _id: admin2Id, role: 'ADMIN', activeState: true, tokenVersion: 0, email: 'a2@nirdc.gov.lk', password: passHash },
        { _id: superAdminId, role: 'SUPER_ADMIN', activeState: true, tokenVersion: 0, email: 'sa@nirdc.gov.lk', password: passHash },
        { _id: dirId, role: 'DIRECTOR', activeState: true, tokenVersion: 0, email: 'dir@nirdc.gov.lk', password: passHash },
        { _id: userId, role: 'USER', activeState: true, tokenVersion: 0, email: 'u@nirdc.gov.lk', firstName: 'U', lastName: 'One', password: passHash }
      );
      const a1Tok = makeToken({ id: String(admin1Id), role: 'ADMIN', email: 'a1@nirdc.gov.lk', tokenVersion: 0 });
      const dirTok = makeToken({ id: String(dirId), role: 'DIRECTOR', email: 'dir@nirdc.gov.lk', tokenVersion: 0 });

      const updSa = await fetch(`${baseUrl}/api/v1/users/admin/update-user/${superAdminId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${a1Tok}` },
        body: JSON.stringify({ firstName: 'Escalated' }),
      });
      assert.equal(updSa.status, 403);

      const updAdmin2 = await fetch(`${baseUrl}/api/v1/users/admin/update-user/${admin2Id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${a1Tok}` },
        body: JSON.stringify({ firstName: 'Escalated' }),
      });
      assert.equal(updAdmin2.status, 403);

      const updRole = await fetch(`${baseUrl}/api/v1/users/admin/update-user/${userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${a1Tok}` },
        body: JSON.stringify({ role: 'SUPER_ADMIN', firstName: 'Updated' }),
      });
      assert.equal(updRole.status, 200);
      assert.equal(usersStore.find((u) => String(u._id) === String(userId)).role, 'USER');

      const delSa = await fetch(`${baseUrl}/api/v1/users/admin/delete-user`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${a1Tok}` },
        body: JSON.stringify({ userId: String(superAdminId), adminPassword: 'AdminPass@123' }),
      });
      assert.equal(delSa.status, 403);

      const delAdmin2 = await fetch(`${baseUrl}/api/v1/users/admin/delete-user`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${a1Tok}` },
        body: JSON.stringify({ userId: String(admin2Id), adminPassword: 'AdminPass@123' }),
      });
      assert.equal(delAdmin2.status, 403);

      const delByDir = await fetch(`${baseUrl}/api/v1/users/admin/delete-user`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${dirTok}` },
        body: JSON.stringify({ userId: String(userId), adminPassword: 'AdminPass@123' }),
      });
      assert.equal(delByDir.status, 403);
    });
  });

  describe('3. ReDoS, Email HTML Injection & fileUrl Probes', () => {
    it('completes 50k-char worst-case backtracking inputs in < 50ms across all 5 regex surfaces', async () => {
      const tSlug = performance.now();
      assert.equal(SlugUtil.slugify('a' + '-'.repeat(50000) + '!'), 'a');
      assert(performance.now() - tSlug < 50);

      const tEmail = performance.now();
      const err = new RndApplicationV2({
        userId: new mongoose.Types.ObjectId(),
        applicationId: 'RND-REDOS-CHALLENGER',
        projectDetails: { projectCategory: 'CATEGORY_01' },
        personnel: { principalInvestigator: { email: 'a'.repeat(50000) + '@' } },
        financialSummary: { totalEstimatedCost: 1, requestedFundNIRDC: 1 },
      }).validateSync();
      assert(err?.errors['personnel.principalInvestigator.email']);
      assert(performance.now() - tEmail < 50);

      const prevRedisConn = cacheService.isRedisConnected;
      cacheService.isRedisConnected = false;
      const tCache = performance.now();
      await cacheService.clearPattern('('.repeat(25000) + 'a+)+*');
      assert(performance.now() - tCache < 50);
      cacheService.isRedisConnected = prevRedisConn;

      const evil50k = '('.repeat(200) + 'a+)+)+$' + 'a'.repeat(49790);
      let dlStatus = 0;
      const tDl = performance.now();
      await DownloadController.getAllDownloads(
        { query: { search: evil50k } },
        { status(c) { dlStatus = c; return this; }, json(b) { return b; } }
      );
      assert.equal(dlStatus, 200);
      assert(performance.now() - tDl < 50);

      let commStatus = 0;
      const tComm = performance.now();
      await CommercializationApplicationController.getAllCommercializationApplications(
        { query: { search: evil50k, page: '1', limit: '10' } },
        { status(c) { commStatus = c; return this; }, json(b) { return b; } }
      );
      assert.equal(commStatus, 200);
      assert(performance.now() - tComm < 50);
    });

    it('escapes XSS attributes and nested applicationData objects in EmailUtil', async () => {
      const xssUser = {
        email: 'xss@nirdc.gov.lk',
        firstName: '<img src=x onerror=alert(1)>',
        lastName: '" onclick="alert(1)',
        mobile: '+94770000000',
        designation: '<svg onload=alert(1)>',
        institution: 'UOM & "Test"',
      };
      await EmailUtil.sendProposalSubmissionDetailsEmail(xssUser, 'R&D <img src=x onerror=alert(1)>', {
        applicationId: 'APP-XSS-1',
        nested: {
          '" onclick="alert(1)': '<img src=x onerror=alert(1)>',
          items: [{ title: '" onclick="alert(1)' }],
        },
      });
      assert.equal(sentEmails.length, 2);
      for (const mail of sentEmails) {
        assert.equal(mail.html.includes('<img src=x'), false);
        assert.equal(mail.html.includes('<svg'), false);
        assert.equal(mail.html.includes('" onclick="'), false);
      }
    });

    it('rejects data:, javascript:, http: URLs with 400 and accepts uppercase/whitespace-padded https: URLs', async () => {
      const adminTok = makeToken({ id: new mongoose.Types.ObjectId().toString(), role: 'ADMIN', email: 'adm@nirdc.gov.lk' });

      for (const bad of ['javascript:alert(1)', 'data:text/html,<script>alert(1)</script>', 'http://example.com/file.pdf']) {
        const res = await fetch(`${baseUrl}/api/v1/downloads`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminTok}` },
          body: JSON.stringify({ title: { en: 'Bad URL' }, fileUrl: bad }),
        });
        assert.equal(res.status, 400, `Expected 400 for ${bad}`);
      }

      for (const ok of ['HTTPS://EXAMPLE.COM/file.pdf', '   https://example.com/file.pdf   ']) {
        const res = await fetch(`${baseUrl}/api/v1/downloads`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminTok}` },
          body: JSON.stringify({ title: { en: 'Good URL' }, fileUrl: ok }),
        });
        assert.equal(res.status, 201, `Expected 201 for ${ok}`);
      }
    });

    it('BUG REGRESSION: rejects whitespace-only fileUrl ("   ") on POST /api/v1/downloads with 400 (not 500)', async () => {
      const adminTok = makeToken({ id: new mongoose.Types.ObjectId().toString(), role: 'ADMIN', email: 'adm@nirdc.gov.lk' });
      const res = await fetch(`${baseUrl}/api/v1/downloads`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminTok}` },
        body: JSON.stringify({ title: { en: 'Blank URL' }, fileUrl: '   ' }),
      });
      assert.equal(res.status, 400);
    });
  });

  describe('4. CORS, Review Immutability & Rate Limiters', () => {
    it('rejects null origin, subdomain spoofing, and disallowed OPTIONS preflight with 403 (not 500)', async () => {
      const script = `
        const http = require('node:http');
        const app = require('./index');
        const server = http.createServer(app);
        server.listen(0, '127.0.0.1', async () => {
          const base = 'http://127.0.0.1:' + server.address().port;
          const out = [];
          for (const reqSpec of JSON.parse(process.env.PROBE_REQS)) {
            const res = await fetch(base + '/health', {
              method: reqSpec.method || 'GET',
              headers: reqSpec.origin !== undefined ? { Origin: reqSpec.origin } : {},
            });
            out.push({ ...reqSpec, status: res.status });
          }
          console.log(JSON.stringify(out));
          server.close(() => process.exit(0));
        });
      `;
      const { stdout } = await execFileAsync(process.execPath, ['-e', script], {
        cwd: path.resolve(__dirname, '..'),
        env: {
          ...process.env,
          VERCEL: '1',
          NODE_ENV: 'production',
          FRONTEND_URL: 'https://nirdc.gov.lk',
          ALLOWED_ORIGINS: '',
          PROBE_REQS: JSON.stringify([
            { origin: 'null' },
            { origin: 'https://nirdc.gov.lk.evil.com' },
            { origin: 'https://evil.com', method: 'OPTIONS' },
            { origin: 'https://nirdc.gov.lk' },
          ]),
        },
        timeout: 15000,
      });
      const corsOut = JSON.parse(stdout.trim().split('\n').pop());
      assert.equal(corsOut[0].status, 403);
      assert.equal(corsOut[1].status, 403);
      assert.equal(corsOut[2].status, 403);
      assert.equal(corsOut[3].status, 200);
    });

    it('rejects NaN, Infinity, -1, 101 and COMPLETED overwrites in submitReview', async () => {
      const revId = new mongoose.Types.ObjectId().toString();
      const assignId = new mongoose.Types.ObjectId().toString();
      assignmentsStore.push({
        _id: assignId,
        proposalId: new mongoose.Types.ObjectId().toString(),
        reviewerId: revId,
        status: 'PENDING',
        async save() { return this; },
      });

      for (const bad of [NaN, Infinity, -Infinity, -1, 101]) {
        let code;
        await ReviewAssignmentController.submitReview(
          { user: { id: revId }, params: { assignmentId: assignId }, body: { marks: bad, comment: 'Ok' } },
          { status(c) { code = c; return this; }, json(b) { return b; } }
        );
        assert.equal(code, 400);
      }

      const revTok = makeToken({ id: revId, role: 'REVIEWER', email: 'rev@nirdc.gov.lk' });
      const okRes = await fetch(`${baseUrl}/api/v1/review-assignments/${assignId}/submit`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${revTok}` },
        body: JSON.stringify({ marks: 75, comment: 'Valid review' }),
      });
      assert.equal(okRes.status, 200);

      const owRes = await fetch(`${baseUrl}/api/v1/review-assignments/${assignId}/submit`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${revTok}` },
        body: JSON.stringify({ marks: 90, comment: 'Attempted overwrite' }),
      });
      assert.equal(owRes.status, 409);
    });

    it('enforces mcqSubmitLimiter (429 after 20) and downloadTrackLimiter (429 after 60)', async () => {
      const rlIp = { 'X-Forwarded-For': '10.66.200.1', 'Content-Type': 'application/json' };
      let mcq429At = -1;
      for (let i = 1; i <= 22; i++) {
        const res = await fetch(`${baseUrl}/api/v1/mcqs/submit`, { method: 'POST', headers: rlIp, body: '{}' });
        if (res.status === 429 && mcq429At === -1) mcq429At = i;
      }
      assert.equal(mcq429At, 21);

      const dlIp = { 'X-Forwarded-For': '10.66.200.2' };
      const dlId = new mongoose.Types.ObjectId().toString();
      let dl429At = -1;
      for (let i = 1; i <= 62; i++) {
        const res = await fetch(`${baseUrl}/api/v1/downloads/${dlId}/download`, { method: 'PATCH', headers: dlIp });
        if (res.status === 429 && dl429At === -1) dl429At = i;
      }
      assert.equal(dl429At, 61);
    });
  });
});
