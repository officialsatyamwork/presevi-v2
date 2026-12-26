const express = require('express');
const { requireAuth } = require('../middleware/auth');
const { getEnquiries, saveEnquiries } = require('../utils/store');
const { openResume } = require('../utils/resumeStore');

const router = express.Router();

router.use(requireAuth);

router.get('/', (req, res) => {
  const data = getEnquiries();
  const status = String(req.query.status || '').toLowerCase();
  const type = String(req.query.type || '').toLowerCase();
  const q = String(req.query.q || '').toLowerCase().trim();

  let list = [...(data.enquiries || [])];
  if (status) list = list.filter((e) => String(e.status || '').toLowerCase() === status);
  if (type) list = list.filter((e) => String(e.type || '').toLowerCase() === type);
  if (q) {
    list = list.filter((e) =>
      [e.name, e.email, e.phone, e.company, e.message, e.model, e.resume && e.resume.originalName, JSON.stringify(e.products || [])]
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }

  list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json({ success: true, enquiries: list, total: list.length });
});

router.get('/:id/resume', async (req, res, next) => {
  try {
    const data = getEnquiries();
    const enquiry = (data.enquiries || []).find((e) => e.id === req.params.id);
    if (!enquiry) return res.status(404).json({ success: false, message: 'Enquiry not found' });
    if (!enquiry.resume || !enquiry.resume.filename) {
      return res.status(404).json({ success: false, message: 'No resume attached' });
    }

    const file = await openResume(enquiry.resume);
    if (!file) return res.status(404).json({ success: false, message: 'Resume file not found' });

    const downloadName = String(file.originalName || 'resume').replace(/[\r\n"]/g, '_');
    res.setHeader('Content-Type', file.contentType || 'application/octet-stream');
    res.setHeader('Content-Disposition', `attachment; filename="${downloadName}"`);
    res.setHeader('Cache-Control', 'private, no-store');
    file.stream.on('error', next).pipe(res);
  } catch (err) {
    next(err);
  }
});

router.get('/:id', (req, res) => {
  const data = getEnquiries();
  const enquiry = (data.enquiries || []).find((e) => e.id === req.params.id);
  if (!enquiry) return res.status(404).json({ success: false, message: 'Enquiry not found' });
  res.json({ success: true, enquiry });
});

router.patch('/:id', (req, res) => {
  const data = getEnquiries();
  const idx = (data.enquiries || []).findIndex((e) => e.id === req.params.id);
  if (idx === -1) return res.status(404).json({ success: false, message: 'Enquiry not found' });

  const current = data.enquiries[idx];
  const next = {
    ...current,
    status: req.body.status !== undefined ? String(req.body.status) : current.status,
    notes: req.body.notes !== undefined ? String(req.body.notes) : current.notes,
    updatedAt: new Date().toISOString()
  };
  data.enquiries[idx] = next;
  saveEnquiries(data);
  res.json({ success: true, enquiry: next });
});

router.delete('/:id', (req, res) => {
  const data = getEnquiries();
  const before = (data.enquiries || []).length;
  data.enquiries = (data.enquiries || []).filter((e) => e.id !== req.params.id);
  if (data.enquiries.length === before) {
    return res.status(404).json({ success: false, message: 'Enquiry not found' });
  }
  saveEnquiries(data);
  res.json({ success: true, message: 'Enquiry deleted' });
});

module.exports = router;
