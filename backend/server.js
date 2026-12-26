const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const config = require('./src/config');
const { initStore, getUploadBucket } = require('./src/utils/store');
const { securityHeaders, rateLimit } = require('./src/middleware/security');

const authRoutes = require('./src/routes/auth');
const productRoutes = require('./src/routes/products');
const enquiryRoutes = require('./src/routes/enquiries');
const uploadRoutes = require('./src/routes/upload');
const reportRoutes = require('./src/routes/reports');
const publicRoutes = require('./src/routes/public');

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

function allowedOrigins() {
  if (config.frontendOrigin === '*') return true;
  return config.frontendOrigin.split(',').map((s) => s.trim()).filter(Boolean);
}

app.use(securityHeaders);
app.use(cors({
  origin: allowedOrigins(),
  credentials: true
}));
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

app.get('/health', (_req, res) => {
  res.json({ success: true, service: 'presevi', time: new Date().toISOString() });
});

function staticCache(res, filePath) {
  if (filePath.endsWith('.html')) {
    res.setHeader('Cache-Control', 'no-cache');
  } else {
    res.setHeader('Cache-Control', 'public, max-age=86400');
  }
}

app.get('/uploads/:subdir(images|pdfs)/:filename', (req, res, next) => {
  const bucket = getUploadBucket();
  if (!bucket) return next();
  const key = `${req.params.subdir}/${req.params.filename}`;
  bucket.find({ filename: key }).sort({ uploadDate: -1 }).limit(1).toArray()
    .then(([file]) => {
      if (!file) return res.status(404).json({ success: false, message: 'File not found' });
      res.set('Content-Type', (file.metadata && file.metadata.contentType) || 'application/octet-stream');
      res.set('Cache-Control', 'public, max-age=31536000, immutable');
      bucket.openDownloadStream(file._id).on('error', next).pipe(res);
    })
    .catch(next);
});
app.use('/uploads/resumes', (_req, res) => {
  res.status(404).json({ success: false, message: 'Not found' });
});
app.use('/uploads', express.static(path.join(config.uploadsDir), { setHeaders: staticCache }));

const hasLocalFrontend = fs.existsSync(config.frontendAssetsDir);
if (hasLocalFrontend) {
  app.use('/assests', express.static(path.join(config.frontendAssetsDir, 'assests'), { setHeaders: staticCache }));
} else if (/^https?:\/\//.test(config.frontendOrigin.split(',')[0] || '')) {

  app.use('/assests', (req, res) => {
    const origin = config.frontendOrigin.split(',')[0].trim().replace(/\/+$/, '');
    res.redirect(302, origin + '/assests' + req.url);
  });
}
app.use('/frontend', express.static(config.frontendAssetsDir, { setHeaders: staticCache }));

app.use('/admin', express.static(path.join(__dirname, 'admin'), {
  extensions: ['html'],
  setHeaders: staticCache
}));
app.get('/admin/:view(dashboard|products|enquiries|reports)', (_req, res) => {
  res.setHeader('Cache-Control', 'no-cache');
  res.sendFile(path.join(__dirname, 'admin', 'index.html'));
});

const loginLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 12,
  message: 'Too many login attempts. Please wait and try again.'
});
const enquiryLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: 'Too many enquiries from this network. Please try again later.'
});

app.use('/api/auth/login', loginLimit);
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/enquiries', enquiryRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/public/enquiries', enquiryLimit);
app.use('/api/public', publicRoutes);

function cleanPageName(fileName) {
  const base = String(fileName || '').replace(/\.html$/i, '');
  if (!base || /^index$/i.test(base)) return 'home';
  return base.toLowerCase();
}

app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();
  const urlPath = req.path || '';
  if (
    urlPath.startsWith('/admin') ||
    urlPath.startsWith('/api') ||
    urlPath.startsWith('/uploads') ||
    urlPath.startsWith('/assests') ||
    urlPath.startsWith('/frontend') ||
    urlPath === '/health'
  ) {
    return next();
  }

  const suffix = req.url.slice(urlPath.length);
  if (urlPath === '/' || /^\/index(?:\.html)?$/i.test(urlPath)) {
    return res.redirect(301, '/home' + suffix);
  }

  const htmlMatch = urlPath.match(/^\/([^/]+)\.html$/i);
  if (htmlMatch) {
    return res.redirect(301, '/' + cleanPageName(htmlMatch[1]) + suffix);
  }
  next();
});

app.get(['/home', '/home/'], (_req, res) => {
  res.setHeader('Cache-Control', 'no-cache');
  res.sendFile(path.join(config.frontendAssetsDir, 'index.html'));
});

app.use(express.static(config.frontendAssetsDir, {
  extensions: ['html'],
  setHeaders: staticCache
}));

app.use((err, _req, res, _next) => {
  console.error(err);
  const message = config.isProduction ? 'Server error' : (err.message || 'Server error');
  res.status(500).json({ success: false, message });
});

initStore()
  .then(() => {
    const server = app.listen(config.port, config.host, () => {
      const base = `http://localhost:${config.port}`;
      console.log(`Presevi backend running on ${config.host}:${config.port}`);
      console.log(`Website:     ${base}/`);
      console.log(`Admin panel: ${base}/admin/`);
      console.log(`Health:      ${base}/health`);
    });

    const shutdown = (signal) => {
      console.log(`${signal} received, shutting down`);
      server.close(() => process.exit(0));
      setTimeout(() => process.exit(1), 8000).unref();
    };
    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
  })
  .catch((err) => {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  });
