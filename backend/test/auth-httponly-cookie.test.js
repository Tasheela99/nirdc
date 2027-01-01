const { describe, it, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const express = require('express');
const bodyParser = require('body-parser');
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');

process.env.SECRET_KEY = process.env.SECRET_KEY || 'test-cookie-auth-secret-key';

const UserSchema = require('../schemas/UserSchema');
const UserRoute = require('../routes/UserRoute');
const ResearchCommercializationApplicationV2 = require('../schemas/ResearchCommercializationApplicationV2Schema');
const ResearchCommercializationApplicationV2Route = require('../routes/ResearchCommercializationApplicationV2Route');
const { AUTH_COOKIE_NAME } = require('../utils/AuthCookieUtil');

describe('HttpOnly Secure Cookie Authentication Flow', () => {
  let server;
  let baseUrl;
  let originalFindOne;
  let originalFindById;
  let originalAppSave;
  let mockUser;
  let savedApps = [];

  before(async () => {
    const hashedPassword = await bcrypt.hash('StrongPass@123', 10);
    const userId = new mongoose.Types.ObjectId();

    mockUser = {
      _id: userId,
      email: 'cookie-user@nirdc.gov.lk',
      userName: 'cookieuser',
      role: 'USER',
      activeState: true,
      isVerified: true,
      mustChangePassword: false,
      password: hashedPassword,
      lastLoginTime: null,
      async save() {
        return this;
      },
    };

    originalFindOne = UserSchema.findOne;
    originalFindById = UserSchema.findById;
    originalAppSave = ResearchCommercializationApplicationV2.prototype.save;

    UserSchema.findOne = async (query) => {
      if (query && query.email === mockUser.email) return mockUser;
      return null;
    };

    UserSchema.findById = (id) => ({
      async select() {
        if (String(id) === String(mockUser._id)) return mockUser;
        return null;
      },
    });

    ResearchCommercializationApplicationV2.prototype.save = async function mockedSave() {
      const err = this.validateSync();
      if (err) throw err;
      savedApps.push(this.toObject());
      return this;
    };

    const app = express();
    app.set('trust proxy', 1);
    app.use(bodyParser.json());
    app.use('/api/v1/users', UserRoute);
    app.use('/api/v2/research-commercialization-applications', ResearchCommercializationApplicationV2Route);

    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}`;
  });

  after(async () => {
    UserSchema.findOne = originalFindOne;
    UserSchema.findById = originalFindById;
    ResearchCommercializationApplicationV2.prototype.save = originalAppSave;
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  beforeEach(() => {
    savedApps = [];
    mockUser.activeState = true;
  });

  it('sets HttpOnly + Secure cookie on sign-in and never exposes JWT in JSON body or Authorization header', async () => {
    const res = await fetch(`${baseUrl}/api/v1/users/sign-in`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Forwarded-Proto': 'https',
        'X-Forwarded-Host': 'api.nirdc.gov.lk',
        Origin: 'https://nirdc.gov.lk',
      },
      body: JSON.stringify({ email: mockUser.email, password: 'StrongPass@123' }),
    });
    const body = await res.json();
    const setCookie = res.headers.get('set-cookie') || '';

    assert.equal(res.status, 200);
    assert.equal(body.status, true);
    assert.equal(body.token, undefined, 'JWT token must NOT be exposed in JSON response body');
    assert.equal(res.headers.get('authorization'), null, 'JWT token must NOT be exposed in Authorization response header');
    assert.equal(body.user.email, mockUser.email);
    assert.equal(body.user.role, 'USER');

    assert(setCookie.includes(`${AUTH_COOKIE_NAME}=`), 'Must set auth cookie');
    assert(/HttpOnly/i.test(setCookie), 'Cookie must have HttpOnly flag');
    assert(/Secure/i.test(setCookie), 'Cookie must have Secure flag under HTTPS');
    assert(/SameSite=Lax/i.test(setCookie), 'Same-site cookie must default to SameSite=Lax');
  });

  it('uses SameSite=None; Secure for cross-site HTTPS origins so browser sends cookie', async () => {
    const res = await fetch(`${baseUrl}/api/v1/users/sign-in`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Forwarded-Proto': 'https',
        Origin: 'https://nirdc-web.vercel.app',
      },
      body: JSON.stringify({ email: mockUser.email, password: 'StrongPass@123' }),
    });
    const setCookie = res.headers.get('set-cookie') || '';

    assert.equal(res.status, 200);
    assert(/HttpOnly/i.test(setCookie));
    assert(/Secure/i.test(setCookie));
    assert(/SameSite=None/i.test(setCookie));
  });

  it('authenticates GET /users/me and protected V2 application create using ONLY the HttpOnly cookie', async () => {
    // 1. Sign in and capture cookie pair
    const loginRes = await fetch(`${baseUrl}/api/v1/users/sign-in`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: mockUser.email, password: 'StrongPass@123' }),
    });
    const setCookie = loginRes.headers.get('set-cookie') || '';
    const cookiePair = setCookie.split(';')[0];
    assert(cookiePair.startsWith(`${AUTH_COOKIE_NAME}=`));

    // 2. Restore session via GET /api/v1/users/me with ONLY Cookie header (no Authorization header)
    const meRes = await fetch(`${baseUrl}/api/v1/users/me`, {
      headers: { Cookie: cookiePair },
    });
    const meBody = await meRes.json();
    assert.equal(meRes.status, 200);
    assert.equal(meBody.status, true);
    assert.equal(meBody.user.email, mockUser.email);
    assert.equal(meBody.user.role, 'USER');

    // 3. Submit to protected V2 route using ONLY Cookie header (no Authorization header)
    const createRes = await fetch(`${baseUrl}/api/v2/research-commercialization-applications/create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: cookiePair,
      },
      body: JSON.stringify({
        projectInformation: {
          projectName: { en: 'Cookie Authenticated Project', si: '', ta: '' },
          projectCategory: 'PROJECT_CATEGORY_01',
        },
      }),
    });
    const createBody = await createRes.json();
    assert.equal(createRes.status, 201, `Expected 201, got ${createRes.status}: ${JSON.stringify(createBody)}`);
    assert.equal(savedApps.length, 1);
    assert.equal(String(savedApps[0].userId), String(mockUser._id));
  });

  it('clears the HttpOnly cookie on POST /users/sign-out and rejects unauthenticated /users/me', async () => {
    const outRes = await fetch(`${baseUrl}/api/v1/users/sign-out`, {
      method: 'POST',
      headers: { 'X-Forwarded-Proto': 'https' },
    });
    const outBody = await outRes.json();
    const setCookie = outRes.headers.get('set-cookie') || '';

    assert.equal(outRes.status, 200);
    assert.equal(outBody.status, true);
    assert(setCookie.includes(`${AUTH_COOKIE_NAME}=;`));
    assert(/HttpOnly/i.test(setCookie));
    assert(/Secure/i.test(setCookie));

    const unauthMe = await fetch(`${baseUrl}/api/v1/users/me`);
    assert.equal(unauthMe.status, 401);
  });

  it('rejects GET /users/me with 401 and clears the auth cookie when activeState is false', async () => {
    const loginRes = await fetch(`${baseUrl}/api/v1/users/sign-in`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: mockUser.email, password: 'StrongPass@123' }),
    });
    assert.equal(loginRes.status, 200);
    const cookiePair = (loginRes.headers.get('set-cookie') || '').split(';')[0];
    assert(cookiePair.startsWith(`${AUTH_COOKIE_NAME}=`));

    mockUser.activeState = false;

    const meRes = await fetch(`${baseUrl}/api/v1/users/me`, {
      headers: { Cookie: cookiePair },
    });
    const meBody = await meRes.json();
    const clearedCookie = meRes.headers.get('set-cookie') || '';

    assert.equal(meRes.status, 401);
    assert.equal(meBody.status, false);
    assert(clearedCookie.includes(`${AUTH_COOKIE_NAME}=;`), 'Must clear auth cookie when user is inactive');
  });
});
