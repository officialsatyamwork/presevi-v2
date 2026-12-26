const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const config = require('../config');
const { getUploadBucket } = require('./store');

const MAX_RESUME_BYTES = 10 * 1024 * 1024;
const ALLOWED_EXT = new Set(['.pdf', '.doc', '.docx']);

function resumesDir() {
  return path.join(config.uploadsDir, 'resumes');
}

function ensureResumesDir() {
  const dir = resumesDir();
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  return dir;
}

function extensionOf(name) {
  return path.extname(String(name || '')).toLowerCase();
}

function looksLikePdf(buffer) {
  return Buffer.isBuffer(buffer) && buffer.slice(0, 5).toString('utf8') === '%PDF-';
}

function looksLikeDoc(buffer) {
  return Buffer.isBuffer(buffer) && buffer.length >= 8 &&
    buffer[0] === 0xd0 && buffer[1] === 0xcf && buffer[2] === 0x11 && buffer[3] === 0xe0;
}

function looksLikeDocx(buffer) {
  return Buffer.isBuffer(buffer) && buffer.length >= 2 && buffer[0] === 0x50 && buffer[1] === 0x4b;
}

function validateResumeFile(file) {
  if (!file || !file.buffer || !file.buffer.length) {
    const err = new Error('Please upload your resume.');
    err.status = 400;
    throw err;
  }
  if (file.size > MAX_RESUME_BYTES || file.buffer.length > MAX_RESUME_BYTES) {
    const err = new Error('Resume must be 10 MB or smaller.');
    err.status = 400;
    throw err;
  }

  const ext = extensionOf(file.originalname);
  if (!ALLOWED_EXT.has(ext)) {
    const err = new Error('Resume must be a PDF, DOC, or DOCX file.');
    err.status = 400;
    throw err;
  }

  const validMagic = (ext === '.pdf' && looksLikePdf(file.buffer)) ||
    (ext === '.doc' && looksLikeDoc(file.buffer)) ||
    (ext === '.docx' && looksLikeDocx(file.buffer));
  if (!validMagic) {
    const err = new Error('The uploaded resume file is not a valid PDF, DOC, or DOCX.');
    err.status = 400;
    throw err;
  }

  return ext;
}

function contentTypeFor(ext, fallback) {
  if (ext === '.pdf') return 'application/pdf';
  if (ext === '.doc') return 'application/msword';
  if (ext === '.docx') return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  return fallback || 'application/octet-stream';
}

function saveToBucket(bucket, key, file, contentType) {
  return new Promise((resolve, reject) => {
    const stream = bucket.openUploadStream(key, { metadata: { contentType } });
    stream.on('error', reject);
    stream.on('finish', resolve);
    stream.end(file.buffer);
  });
}

async function storeResume(file) {
  const ext = validateResumeFile(file);
  const filename = `${Date.now()}-${uuidv4()}${ext}`;
  const contentType = contentTypeFor(ext, file.mimetype);
  const bucket = getUploadBucket();

  if (bucket) {
    await saveToBucket(bucket, `resumes/${filename}`, file, contentType);
  } else {
    ensureResumesDir();
    fs.writeFileSync(path.join(resumesDir(), filename), file.buffer);
  }

  return {
    filename,
    originalName: String(file.originalname || `resume${ext}`).slice(0, 200),
    contentType,
    size: file.buffer.length
  };
}

function safeResumeFilename(filename) {
  const name = path.basename(String(filename || ''));
  if (!name || name !== filename || !/^[a-zA-Z0-9._-]+$/.test(name)) return '';
  if (!ALLOWED_EXT.has(extensionOf(name))) return '';
  return name;
}

async function openResume(resume) {
  const filename = safeResumeFilename(resume && resume.filename);
  if (!filename) return null;

  const bucket = getUploadBucket();
  if (bucket) {
    const files = await bucket.find({ filename: `resumes/${filename}` }).sort({ uploadDate: -1 }).limit(1).toArray();
    if (!files.length) return null;
    return {
      stream: bucket.openDownloadStream(files[0]._id),
      contentType: (files[0].metadata && files[0].metadata.contentType) || resume.contentType || 'application/octet-stream',
      originalName: resume.originalName || filename
    };
  }

  const full = path.join(resumesDir(), filename);
  if (!fs.existsSync(full)) return null;
  return {
    stream: fs.createReadStream(full),
    contentType: resume.contentType || contentTypeFor(extensionOf(filename)),
    originalName: resume.originalName || filename
  };
}

module.exports = {
  MAX_RESUME_BYTES,
  storeResume,
  openResume,
  safeResumeFilename
};
