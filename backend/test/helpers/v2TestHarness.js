const http = require('node:http');
const os = require('node:os');
const express = require('express');
const bodyParser = require('body-parser');
const fileUpload = require('express-fileupload');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

process.env.SECRET_KEY = process.env.SECRET_KEY || 'test-v2-shared-secret-key';

const FileUploadAwsUtil = require('../../utils/FileUploadAwsUtil');

/** Installs an offline S3 stub on FileUploadAwsUtil and returns the call log array. */
function installS3Stub() {
  const uploadedCalls = [];
  FileUploadAwsUtil.handleFileUploads = async (files, folder, userId, prefix) => {
    const list = Array.isArray(files) ? files : [files];
    return list.map((f, idx) => {
      const url = `https://test-bucket.s3.amazonaws.com/${folder}/${userId}/${prefix}-${idx}-${f.name}`;
      uploadedCalls.push({ folder, userId, prefix, name: f.name, url });
      return url;
    });
  };
  return uploadedCalls;
}

/** Creates an isolated Express server mounting a single V2 router on an ephemeral local port. */
async function startV2TestServer(mountPath, router) {
  const app = express();
  app.use(bodyParser.urlencoded({ extended: false, limit: '50mb' }));
  app.use(bodyParser.json({ limit: '50mb' }));
  app.use(
    fileUpload({
      useTempFiles: true,
      tempFileDir: os.tmpdir(),
      limits: { fileSize: 50 * 1024 * 1024 },
    })
  );
  app.use(mountPath, router);

  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();

  return {
    server,
    baseUrl: `http://127.0.0.1:${port}${mountPath}`,
    close: () => new Promise((resolve) => server.close(resolve)),
  };
}

/** Generates a test user ObjectId and signed HS256 JWT matching AuthMiddleware. */
function createTestUserToken(email = 'applicant@example.lk', role = 'USER') {
  const userId = new mongoose.Types.ObjectId().toString();
  const token = jwt.sign({ id: userId, role, email }, process.env.SECRET_KEY, {
    algorithm: 'HS256',
    expiresIn: '1h',
  });
  return { userId, token };
}

const enOnly = (en) => ({ en, si: '', ta: '' });
const siOnly = (si) => ({ en: '', si, ta: '' });
const taOnly = (ta) => ({ en: '', si: '', ta });

module.exports = {
  installS3Stub,
  startV2TestServer,
  createTestUserToken,
  enOnly,
  siOnly,
  taOnly,
};
