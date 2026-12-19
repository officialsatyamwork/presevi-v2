const crypto = require('crypto');
const express = require('express');
const jwt = require('jsonwebtoken');
const config = require('../config');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

function safeEqual(left, right) {
  const a = Buffer.from(String(left || ''), 'utf8');
  const b = Buffer.from(String(right || ''), 'utf8');
  if (a.length !== b.length) {
    crypto.timingSafeEqual(a, a);
    return false;
  }
  return crypto.timingSafeEqual(a, b);
}

router.post('/login', (req, res) => {
  const { username, password } = req.body || {};
  const userOk = safeEqual(username, config.adminUsername);
  const passOk = safeEqual(password, config.adminPassword);
  if (!userOk || !passOk) {
    return res.status(401).json({ success: false, message: 'Invalid username or password' });
  }

  const token = jwt.sign(
    { username: config.adminUsername, role: 'admin' },
    config.jwtSecret,
    { expiresIn: '12h' }
  );

  res.json({
    success: true,
    token,
    admin: { username: config.adminUsername, role: 'admin' }
  });
});

router.get('/me', requireAuth, (req, res) => {
  res.json({ success: true, admin: req.admin });
});

module.exports = router;
