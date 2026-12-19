require('dotenv').config();
const path = require('path');

const missing = ['JWT_SECRET', 'ADMIN_USERNAME', 'ADMIN_PASSWORD'].filter((k) => !process.env[k]);
if (missing.length) {
  throw new Error(`Missing required env vars: ${missing.join(', ')}. Set them in backend/.env`);
}

const isProduction = String(process.env.NODE_ENV || '').toLowerCase() === 'production';
const jwtSecret = process.env.JWT_SECRET;
const adminPassword = process.env.ADMIN_PASSWORD;
const frontendOrigin = process.env.FRONTEND_ORIGIN || (isProduction
  ? 'https://presevi.in,https://www.presevi.in'
  : '*');

if (isProduction) {
  const problems = [];
  if (!jwtSecret || jwtSecret.length < 32 || /change-in-production/i.test(jwtSecret)) {
    problems.push('JWT_SECRET must be a unique value of at least 32 characters');
  }
  if (!adminPassword || adminPassword.length < 10) {
    problems.push('ADMIN_PASSWORD must be at least 10 characters');
  }
  if (frontendOrigin === '*') {
    problems.push('FRONTEND_ORIGIN must list the live website origin, not *');
  }
  if (problems.length) {
    throw new Error(`Production config error: ${problems.join('; ')}`);
  }
  if (!process.env.MONGODB_URI) {
    console.warn('MONGODB_URI is not set. Enquiry and product data will use local JSON files, which may not persist on cloud hosts.');
  }
}

module.exports = {
  isProduction,
  port: Number(process.env.PORT) || 5050,
  host: process.env.HOST || '0.0.0.0',
  jwtSecret,
  adminUsername: process.env.ADMIN_USERNAME,
  adminPassword,
  frontendOrigin,
  mongoUri: process.env.MONGODB_URI || '',
  mongoDb: process.env.MONGODB_DB || 'presevi',
  publicApiUrl: process.env.PUBLIC_API_URL || 'https://presevi-backend.onrender.com',
  rootDir: path.join(__dirname, '..'),
  dataDir: path.join(__dirname, '..', 'data'),
  uploadsDir: path.join(__dirname, '..', 'uploads'),
  frontendAssetsDir: path.join(__dirname, '..', '..', 'frontend')
};
