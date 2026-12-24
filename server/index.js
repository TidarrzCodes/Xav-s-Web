import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import multer from 'multer';
import { initDatabase, getPool, getPublicContent } from './db.js';
import { verifyPassword, signToken, requireAdmin } from './auth.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const UPLOADS_DIR = path.join(ROOT_DIR, 'public', 'uploads');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const ALLOWED_MIME = new Map([
  ['image/jpeg', '.jpg'],
  ['image/png', '.png'],
  ['image/webp', '.webp'],
  ['image/avif', '.avif'],
]);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const ext = ALLOWED_MIME.get(file.mimetype) || path.extname(file.originalname).toLowerCase() || '.jpg';
    const base = path
      .basename(file.originalname, path.extname(file.originalname))
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, '-')
      .slice(0, 40) || 'photo';
    cb(null, `${Date.now()}-${base}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME.has(file.mimetype)) {
      return cb(new Error('Only JPG, PNG, WebP, and AVIF images are allowed.'));
    }
    return cb(null, true);
  },
});

const app = express();
app.use(express.json({ limit: '1mb' }));
app.use('/uploads', express.static(UPLOADS_DIR));

let dbReady = false;
let dbError = null;

function makeSlug(text) {
  const base = String(text || 'item')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 50);
  return `${base || 'item'}-${Date.now().toString(36)}`;
}

function buildResultText({ qualifying, raceFinish, result }) {
  if (result && result.trim()) return result.trim();
  const q = (qualifying || '').trim();
  const r = (raceFinish || '').trim();
  if (q && r) return `Qualifying: ${q}  /  Race Result: ${r}`;
  if (r) return `Race Result: ${r}`;
  if (q) return `Qualifying: ${q}`;
  return 'Official Session Result';
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, dbReady, dbError });
});

app.get('/api/content', async (_req, res) => {
  if (!dbReady) {
    return res.status(503).json({ error: dbError || 'MySQL database is not connected.' });
  }
  try {
    const content = await getPublicContent();
    return res.json(content);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.post('/api/admin/login', (req, res) => {
  const { password } = req.body || {};
  if (!verifyPassword(password)) {
    return res.status(401).json({ error: 'Invalid admin password.' });
  }
  return res.json({ token: signToken({ role: 'admin' }) });
});

app.get('/api/admin/verify', requireAdmin, (_req, res) => {
  res.json({ ok: true });
});

app.post('/api/admin/upload', requireAdmin, (req, res) => {
  upload.single('photo')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ error: err.message || 'Upload failed.' });
    }
    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided.' });
    }
    return res.status(201).json({ url: `/uploads/${req.file.filename}` });
  });
});

app.post('/api/admin/podiums', requireAdmin, async (req, res) => {
  if (!dbReady) return res.status(503).json({ error: dbError || 'Database unavailable.' });
  const { badge, title, qualifying, raceFinish, result, location, summary, image, alt } = req.body || {};
  if (!title || !summary || !image) {
    return res.status(400).json({ error: 'Title, summary, and photo are required.' });
  }
  try {
    const db = getPool();
    const [[{ maxOrder }]] = await db.query('SELECT COALESCE(MAX(sort_order), 0) AS maxOrder FROM achievements');
    const slug = makeSlug(title);
    const resultText = buildResultText({ qualifying, raceFinish, result });
    const [insertRes] = await db.query(
      `INSERT INTO achievements (slug, badge, title, qualifying, race_finish, result_text, location, summary, image_url, alt_text, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        slug,
        (badge || 'Barcode Gokart SWS Group B Senior Final').trim(),
        title.trim(),
        (qualifying || '').trim(),
        (raceFinish || '').trim(),
        resultText,
        (location || 'Barcode Gokart').trim(),
        summary.trim(),
        image.trim(),
        (alt || `${title.trim()} - ${(location || 'Barcode Gokart').trim()}`).trim(),
        Number(maxOrder) + 1,
      ]
    );
    const content = await getPublicContent();
    return res.status(201).json({ id: insertRes.insertId, content });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.put('/api/admin/podiums/:id', requireAdmin, async (req, res) => {
  if (!dbReady) return res.status(503).json({ error: dbError || 'Database unavailable.' });
  const id = Number(req.params.id);
  const { badge, title, qualifying, raceFinish, result, location, summary, image, alt, sortOrder } = req.body || {};
  if (!id || !title || !summary || !image) {
    return res.status(400).json({ error: 'Valid id, title, summary, and photo are required.' });
  }
  try {
    const db = getPool();
    const resultText = buildResultText({ qualifying, raceFinish, result });
    await db.query(
      `UPDATE achievements
       SET badge = ?, title = ?, qualifying = ?, race_finish = ?, result_text = ?, location = ?, summary = ?, image_url = ?, alt_text = ?, sort_order = COALESCE(?, sort_order)
       WHERE id = ?`,
      [
        (badge || 'Barcode Gokart SWS Group B Senior Final').trim(),
        title.trim(),
        (qualifying || '').trim(),
        (raceFinish || '').trim(),
        resultText,
        (location || 'Barcode Gokart').trim(),
        summary.trim(),
        image.trim(),
        (alt || `${title.trim()} - ${(location || 'Barcode Gokart').trim()}`).trim(),
        sortOrder !== undefined ? Number(sortOrder) : null,
        id,
      ]
    );
    const content = await getPublicContent();
    return res.json({ content });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.delete('/api/admin/podiums/:id', requireAdmin, async (req, res) => {
  if (!dbReady) return res.status(503).json({ error: dbError || 'Database unavailable.' });
  const id = Number(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid achievement id.' });
  try {
    const db = getPool();
    await db.query('DELETE FROM achievements WHERE id = ?', [id]);
    const content = await getPublicContent();
    return res.json({ content });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.put('/api/admin/stats', requireAdmin, async (req, res) => {
  if (!dbReady) return res.status(503).json({ error: dbError || 'Database unavailable.' });
  const { stats } = req.body || {};
  if (!Array.isArray(stats)) {
    return res.status(400).json({ error: 'Stats array is required.' });
  }
  try {
    const db = getPool();
    for (const item of stats) {
      if (!item.id) continue;
      await db.query(
        'UPDATE driver_stats SET label = ?, prefix = ?, stat_value = ? WHERE id = ?',
        [String(item.label || '').trim(), String(item.prefix || '').trim(), Number(item.value || 0), Number(item.id)]
      );
    }
    const content = await getPublicContent();
    return res.json({ content });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.post('/api/admin/gallery', requireAdmin, async (req, res) => {
  if (!dbReady) return res.status(503).json({ error: dbError || 'Database unavailable.' });
  const { caption, image, alt } = req.body || {};
  if (!caption || !image) {
    return res.status(400).json({ error: 'Caption and photo are required.' });
  }
  try {
    const db = getPool();
    const [[{ maxOrder }]] = await db.query('SELECT COALESCE(MAX(sort_order), 0) AS maxOrder FROM gallery_photos');
    const slug = makeSlug(caption);
    const [insertRes] = await db.query(
      'INSERT INTO gallery_photos (slug, caption, image_url, alt_text, sort_order) VALUES (?, ?, ?, ?, ?)',
      [slug, caption.trim(), image.trim(), (alt || caption).trim(), Number(maxOrder) + 1]
    );
    const content = await getPublicContent();
    return res.status(201).json({ id: insertRes.insertId, content });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.delete('/api/admin/gallery/:id', requireAdmin, async (req, res) => {
  if (!dbReady) return res.status(503).json({ error: dbError || 'Database unavailable.' });
  const id = Number(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid gallery photo id.' });
  try {
    const db = getPool();
    await db.query('DELETE FROM gallery_photos WHERE id = ?', [id]);
    const content = await getPublicContent();
    return res.json({ content });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
      return next();
    }
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

const PORT = Number(process.env.PORT || 3001);

async function start() {
  try {
    await initDatabase();
    dbReady = true;
    console.log('[mysql] Connected and verified tables.');
  } catch (err) {
    dbReady = false;
    dbError = err.message;
    console.error('[mysql] Startup connection warning:', err.message);
  }

  app.listen(PORT, () => {
    console.log(`[api] Server listening on http://localhost:${PORT}`);
  });
}

start();
