const { describe, it, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const {
  startV2TestServer,
  createTestUserToken,
  enOnly,
} = require('./helpers/v2TestHarness');

// Use REAL FileUploadAwsUtil (only stub s3Client.send so magic-byte and filename checks execute for real)
const FileUploadAwsUtil = require('../utils/FileUploadAwsUtil');
const {
  sanitizeText,
  sanitizePayloadDeep,
  validateUploadedFile,
} = require('../utils/SecuritySanitizerUtil');
const ResearchCommercializationApplicationV2 = require('../schemas/ResearchCommercializationApplicationV2Schema');
const ResearchCommercializationApplicationV2Route = require('../routes/ResearchCommercializationApplicationV2Route');

const VALID_PDF_BYTES = Buffer.from('%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\n%%EOF');
const VALID_PNG_BYTES = Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00, 0x00, 0x00, 0x0D]);
const VALID_JPG_BYTES = Buffer.from([0xFF, 0xD8, 0xFF, 0xE0, 0x00, 0x10, 0x4A, 0x46, 0x49, 0x46]);
const VALID_DOCX_BYTES = Buffer.from([0x50, 0x4B, 0x03, 0x04, 0x14, 0x00, 0x06, 0x00]);
const EXE_HEADER_BYTES = Buffer.from([0x4D, 0x5A, 0x90, 0x00, 0x03, 0x00, 0x00, 0x00]); // Windows PE MZ

describe('V2 Application Forms — Security Hardening (XSS, NoSQL Injection, File Upload)', () => {
  let harness;
  let savedDocs = [];
  let s3PutCommands = [];
  let originalSave;
  let originalS3Send;
  let prevAwsBucketName;
  let prevAwsRegion;
  const { token } = createTestUserToken('security-tester@example.lk');

  before(async () => {
    prevAwsBucketName = process.env.AWS_BUCKET_NAME;
    prevAwsRegion = process.env.AWS_REGION;
    process.env.AWS_BUCKET_NAME = 'nirdc-test-bucket';
    process.env.AWS_REGION = 'ap-southeast-1';

    originalS3Send = FileUploadAwsUtil.s3Client.send;
    FileUploadAwsUtil.s3Client.send = async (cmd) => {
      s3PutCommands.push(cmd.input);
      return {};
    };

    originalSave = ResearchCommercializationApplicationV2.prototype.save;
    ResearchCommercializationApplicationV2.prototype.save = async function mockedSave() {
      const validationError = this.validateSync();
      if (validationError) throw validationError;
      savedDocs.push(this.toObject());
      return this;
    };

    harness = await startV2TestServer(
      '/api/v2/research-commercialization-applications',
      ResearchCommercializationApplicationV2Route
    );
  });

  after(async () => {
    if (prevAwsBucketName === undefined) {
      delete process.env.AWS_BUCKET_NAME;
    } else {
      process.env.AWS_BUCKET_NAME = prevAwsBucketName;
    }
    if (prevAwsRegion === undefined) {
      delete process.env.AWS_REGION;
    } else {
      process.env.AWS_REGION = prevAwsRegion;
    }
    FileUploadAwsUtil.s3Client.send = originalS3Send;
    ResearchCommercializationApplicationV2.prototype.save = originalSave;
    if (harness) await harness.close();
  });

  beforeEach(() => {
    savedDocs = [];
    s3PutCommands = [];
  });

  it('strips XSS payloads while preserving legitimate English, Sinhala, and Tamil text', () => {
    const xssInput = `<script>alert('xss')</script>Safe Project <img src=x onerror=alert(1)> javascript:void(0) <svg onload=evil()>ok</svg>`;
    const cleaned = sanitizeText(xssInput);
    assert(!cleaned.includes('<script'), 'Must strip <script>');
    assert(!cleaned.includes('<img'), 'Must strip <img>');
    assert(!cleaned.includes('onerror='), 'Must strip onerror=');
    assert(!cleaned.includes('javascript:'), 'Must strip javascript:');
    assert(!cleaned.includes('<svg'), 'Must strip <svg>');
    assert(cleaned.includes('Safe Project'), 'Must preserve legitimate English text');

    const sinhala = 'සූර්ය බලයෙන් ක්‍රියාත්මක වන පද්ධතිය (100% දේශීය)';
    const tamil = 'சூரிய சக்தியில் இயங்கும் அமைப்பு (100% உள்நாட்டு)';
    assert.equal(sanitizeText(sinhala), sinhala);
    assert.equal(sanitizeText(tamil), tamil);
  });

  it('strips NoSQL operators, prototype pollution keys, and client-forged fileUrls in deep JSON payloads', () => {
    const raw = JSON.parse(
      '{"__proto__":{"isAdmin":true},"constructor":{"prototype":{"hacked":true}},"$where":"1==1","projectInformation":{"projectName":{"en":"<b>Clean</b> Name","$ne":""},"fileUrl":"javascript:alert(1)"},"requiredDocuments":[{"documentType":{"en":"Doc"},"fileUrl":"https://evil.example/malware.exe"}]}'
    );
    const clean = sanitizePayloadDeep(raw, { stripClientFileUrls: true });

    assert.equal(({}).isAdmin, undefined, 'Prototype must not be polluted');
    assert.equal(({}).hacked, undefined, 'Prototype must not be polluted via constructor');
    assert.equal(clean.$where, undefined, 'Top-level $ operator must be stripped');
    assert.equal(clean.projectInformation.projectName.$ne, undefined, 'Nested $ operator must be stripped');
    assert.equal(clean.projectInformation.projectName.en, 'Clean Name');
    assert.equal(clean.projectInformation.fileUrl, undefined, 'Client-supplied fileUrl must be stripped');
    assert.equal(clean.requiredDocuments[0].fileUrl, undefined, 'Forged requiredDocuments fileUrl must be stripped');
  });

  it('rejects malicious files, double extensions, spoofed magic bytes, path traversal, and active text payloads', () => {
    const maliciousCases = [
      { name: 'webshell.php', buf: Buffer.from('<?php system($_GET["c"]); ?>') },
      { name: 'xss.html', buf: Buffer.from('<html><script>alert(1)</script></html>') },
      { name: 'evil.svg', buf: Buffer.from('<svg onload="alert(1)"></svg>') },
      { name: 'shell.php.pdf', buf: VALID_PDF_BYTES },
      { name: 'malware.exe.png', buf: VALID_PNG_BYTES },
      { name: 'xss.html.jpg', buf: VALID_JPG_BYTES },
      // Spoofed extensions: content does NOT match declared extension
      { name: 'fake.pdf', buf: Buffer.from('<html><script>alert(1)</script></html>') },
      { name: 'trojan.png', buf: EXE_HEADER_BYTES },
      { name: 'svg-as-jpg.jpg', buf: Buffer.from('<svg onload=alert(1)>') },
      // Path traversal & null byte
      { name: '../../etc/passwd.pdf', buf: VALID_PDF_BYTES },
      { name: 'shell.php\0.pdf', buf: VALID_PDF_BYTES },
      // Empty file
      { name: 'empty.pdf', buf: Buffer.alloc(0) },
      // Active XSS inside txt/csv
      { name: 'notes.txt', buf: Buffer.from('hello <script>alert(1)</script>') },
      { name: 'data.csv', buf: Buffer.from('col1,col2\n1,<svg onload=alert(1)>') },
    ];

    for (const tc of maliciousCases) {
      assert.throws(
        () => validateUploadedFile({ name: tc.name, size: tc.buf.length }, tc.buf),
        (err) => err.status === 400,
        `Expected HTTP 400 rejection for malicious upload: ${tc.name}`
      );
    }
  });

  it('accepts legitimate PDF, PNG, JPEG, and DOCX files with valid binary signatures', () => {
    const validCases = [
      { name: 'proposal.pdf', buf: VALID_PDF_BYTES, expectedExt: 'pdf' },
      { name: 'prototype.png', buf: VALID_PNG_BYTES, expectedExt: 'png' },
      { name: 'photo.jpg', buf: VALID_JPG_BYTES, expectedExt: 'jpg' },
      { name: 'plan.docx', buf: VALID_DOCX_BYTES, expectedExt: 'docx' },
    ];
    for (const tc of validCases) {
      const result = validateUploadedFile({ name: tc.name, size: tc.buf.length }, tc.buf);
      assert.equal(result.ext, tc.expectedExt);
    }
  });

  it('blocks spoofed HTML-as-PDF upload at the HTTP endpoint with HTTP 400 and never touches S3 or DB', async () => {
    const form = new FormData();
    form.append(
      'data',
      JSON.stringify({
        projectInformation: {
          projectName: enOnly('Valid Project'),
          projectCategory: 'PROJECT_CATEGORY_01',
        },
      })
    );
    form.append(
      'technicalEvaluationDocuments.detailedRDInnovationDescription',
      new Blob(['<html><script>alert("hacked")</script></html>'], { type: 'application/pdf' }),
      'spoofed.pdf'
    );

    const res = await fetch(`${harness.baseUrl}/create`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: form,
    });
    const body = await res.json();

    assert.equal(res.status, 400, `Expected 400 for spoofed PDF, got ${res.status}: ${JSON.stringify(body)}`);
    assert.equal(body.status, false);
    assert.equal(s3PutCommands.length, 0, 'S3 upload must never be called for spoofed files');
    assert.equal(savedDocs.length, 0, 'DB save must never run when upload validation fails');
  });

  it('sanitizes XSS/forged URLs and uploads valid PDF with ContentDisposition=attachment end-to-end', async () => {
    const form = new FormData();
    form.append(
      'data',
      JSON.stringify({
        projectInformation: {
          projectName: enOnly('<script>alert(1)</script>Clean Energy Storage'),
          projectCategory: 'PROJECT_CATEGORY_01',
        },
        technicalEvaluationDocuments: {
          detailedRDInnovationDescription: {
            isProvided: true,
            fileUrl: 'javascript:alert(document.cookie)',
          },
        },
      })
    );
    form.append(
      'technicalEvaluationDocuments.detailedRDInnovationDescription',
      new Blob([VALID_PDF_BYTES], { type: 'application/pdf' }),
      'real-proposal.pdf'
    );

    const res = await fetch(`${harness.baseUrl}/create`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: form,
    });
    const body = await res.json();

    assert.equal(res.status, 201, `Expected 201, got ${res.status}: ${JSON.stringify(body)}`);
    assert.equal(savedDocs.length, 1);
    assert.equal(savedDocs[0].projectInformation.projectName.en, 'Clean Energy Storage');
    assert.equal(s3PutCommands.length, 1);
    assert.equal(s3PutCommands[0].ContentType, 'application/pdf');
    assert.match(s3PutCommands[0].ContentDisposition, /^attachment; filename="real-proposal\.pdf"$/);
    assert.match(
      savedDocs[0].technicalEvaluationDocuments.detailedRDInnovationDescription.fileUrl,
      /^https:\/\/nirdc-test-bucket\.s3\.ap-southeast-1\.amazonaws\.com\//
    );
  });
});
