import express from 'express';
import http from 'http';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(__dirname, 'data');
const BASE_DB_FILE = path.resolve(DATA_DIR, 'worship_db.json');
const DEVICES_DIR = path.resolve(DATA_DIR, 'devices');
const BASE_UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
if (!fs.existsSync(DEVICES_DIR)) {
  fs.mkdirSync(DEVICES_DIR, { recursive: true });
}
if (!fs.existsSync(BASE_UPLOADS_DIR)) {
  fs.mkdirSync(BASE_UPLOADS_DIR, { recursive: true });
}

const ALLOWED_IMG_EXT = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
};

function sanitizeDeviceId(raw) {
  if (typeof raw !== 'string') return 'default';
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9_-]/g, '');
  if (cleaned.length < 4 || cleaned.length > 64) return 'default';
  return cleaned;
}

function getDevicePaths(rawDeviceId) {
  const safeId = sanitizeDeviceId(rawDeviceId);
  if (safeId === 'default') {
    return {
      isDefault: true,
      deviceId: 'default',
      dir: DATA_DIR,
      dbFile: BASE_DB_FILE,
      uploadsDir: BASE_UPLOADS_DIR,
    };
  }
  const deviceDir = path.resolve(DEVICES_DIR, safeId);
  if (!deviceDir.startsWith(DEVICES_DIR + path.sep)) {
    return {
      isDefault: true,
      deviceId: 'default',
      dir: DATA_DIR,
      dbFile: BASE_DB_FILE,
      uploadsDir: BASE_UPLOADS_DIR,
    };
  }
  return {
    isDefault: false,
    deviceId: safeId,
    dir: deviceDir,
    dbFile: path.join(deviceDir, 'worship_db.json'),
    uploadsDir: path.join(deviceDir, 'uploads'),
  };
}

function normalizeDbObject(parsed, deviceId) {
  const now = Date.now();
  return {
    deviceId: parsed && parsed.deviceId ? parsed.deviceId : deviceId,
    deviceName: parsed && typeof parsed.deviceName === 'string' ? parsed.deviceName : '',
    createdAt: Number(parsed && parsed.createdAt) || now,
    serverRevision: Number(parsed && parsed.serverRevision) || 1,
    lastUpdated: Number(parsed && parsed.lastUpdated) || now,
    songs: Array.isArray(parsed && parsed.songs) ? parsed.songs : [],
    setlists: Array.isArray(parsed && parsed.setlists) ? parsed.setlists : [],
    deletedSongs: (parsed && parsed.deletedSongs) || {},
    deletedSetlists: (parsed && parsed.deletedSetlists) || {},
    presentationSettings:
      parsed && parsed.presentationSettings && typeof parsed.presentationSettings === 'object'
        ? parsed.presentationSettings
        : null,
    presentationSettingsUpdatedAt: Number(parsed && parsed.presentationSettingsUpdatedAt) || 0,
    backgroundImageMeta:
      parsed && parsed.backgroundImageMeta && typeof parsed.backgroundImageMeta === 'object'
        ? parsed.backgroundImageMeta
        : null,
  };
}

function readJsonFileSafe(filePath) {
  try {
    if (fs.existsSync(filePath)) {
      return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    }
  } catch (err) {
    console.error('Failed reading DB file:', filePath, err);
  }
  return null;
}

const deviceDbCache = new Map();

function getDeviceDB(rawDeviceId) {
  const paths = getDevicePaths(rawDeviceId);
  if (deviceDbCache.has(paths.deviceId)) {
    return { paths, db: deviceDbCache.get(paths.deviceId) };
  }

  let parsed = readJsonFileSafe(paths.dbFile);
  if (!parsed && !paths.isDefault) {
    // Seed new device cleanly without touching or sharing writes with base DB
    const baseParsed = readJsonFileSafe(BASE_DB_FILE);
    parsed = {
      deviceId: paths.deviceId,
      deviceName: '',
      createdAt: Date.now(),
      serverRevision: 1,
      lastUpdated: Date.now(),
      songs: Array.isArray(baseParsed && baseParsed.songs) ? baseParsed.songs : [],
      setlists: Array.isArray(baseParsed && baseParsed.setlists) ? baseParsed.setlists : [],
      deletedSongs: {},
      deletedSetlists: {},
      presentationSettings: null,
      presentationSettingsUpdatedAt: 0,
      backgroundImageMeta: null,
    };
  }

  const normalized = normalizeDbObject(parsed, paths.deviceId);
  deviceDbCache.set(paths.deviceId, normalized);
  return { paths, db: normalized };
}

function saveDeviceDB(paths, currentDb) {
  try {
    if (!fs.existsSync(paths.dir)) {
      fs.mkdirSync(paths.dir, { recursive: true });
    }
    if (!fs.existsSync(paths.uploadsDir)) {
      fs.mkdirSync(paths.uploadsDir, { recursive: true });
    }
    const tmpFile = `${paths.dbFile}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(currentDb, null, 2), 'utf-8');
    fs.renameSync(tmpFile, paths.dbFile);
  } catch (err) {
    console.error('Failed writing device DB file', paths.dbFile, err);
  }
}

function clearDeviceBackgroundFile(paths, currentDb) {
  if (currentDb.backgroundImageMeta && currentDb.backgroundImageMeta.fileName) {
    const safeName = path.basename(currentDb.backgroundImageMeta.fileName);
    const fullPath = path.resolve(paths.uploadsDir, safeName);
    if (fullPath.startsWith(paths.uploadsDir) && fs.existsSync(fullPath)) {
      try {
        fs.unlinkSync(fullPath);
      } catch {}
    }
  }
}

function extractDeviceId(req) {
  return (
    (req.body && req.body.deviceId) ||
    (req.query && req.query.deviceId) ||
    req.headers['x-device-id'] ||
    'default'
  );
}

function listSavedDevices() {
  const list = [];
  try {
    const entries = fs.readdirSync(DEVICES_DIR, { withFileTypes: true });
    for (const entry of entries) {
      if (!entry.isDirectory()) continue;
      const safeId = sanitizeDeviceId(entry.name);
      if (safeId === 'default') continue;
      const { db } = getDeviceDB(safeId);
      list.push({
        deviceId: db.deviceId || safeId,
        deviceName: db.deviceName || safeId,
        songCount: Array.isArray(db.songs) ? db.songs.length : 0,
        setlistCount: Array.isArray(db.setlists) ? db.setlists.length : 0,
        hasBackgroundImage: Boolean(db.backgroundImageMeta && db.backgroundImageMeta.fileName),
        lastUpdated: Number(db.lastUpdated) || 0,
        createdAt: Number(db.createdAt) || 0,
      });
    }
  } catch (err) {
    console.error('Failed listing saved devices', err);
  }
  list.sort((a, b) => b.lastUpdated - a.lastUpdated);
  return list;
}

const app = express();
const httpServer = http.createServer(app);

app.use(express.json({ limit: '15mb' }));

// Health check
app.get('/api/health', (req, res) => {
  const { db } = getDeviceDB(extractDeviceId(req));
  res.json({
    status: 'ok',
    serverTime: Date.now(),
    deviceCount: listSavedDevices().length,
    serverRevision: db.serverRevision,
    songCount: db.songs.length,
    setlistCount: db.setlists.length,
    hasBackgroundImage: Boolean(db.backgroundImageMeta && db.backgroundImageMeta.fileName),
  });
});

const liveProjectionStore = new Map();
const liveProjectionClients = new Map();

function pushLiveProjectionEvent(deviceId, snapshot) {
  const listeners = liveProjectionClients.get(deviceId);
  if (!listeners || listeners.size === 0) return;
  const payload = `data: ${JSON.stringify(snapshot)}\n\n`;
  for (const clientRes of listeners) {
    try {
      clientRes.write(payload);
    } catch {}
  }
}

app.get('/api/live-projection', (req, res) => {
  const safeId = sanitizeDeviceId(extractDeviceId(req));
  const snapshot = liveProjectionStore.get(safeId) || null;
  res.json({ deviceId: safeId, snapshot });
});

app.get('/api/live-projection/stream', (req, res) => {
  const safeId = sanitizeDeviceId(extractDeviceId(req));
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  if (typeof res.flushHeaders === 'function') {
    res.flushHeaders();
  }

  let clients = liveProjectionClients.get(safeId);
  if (!clients) {
    clients = new Set();
    liveProjectionClients.set(safeId, clients);
  }
  clients.add(res);

  const current = liveProjectionStore.get(safeId);
  if (current) {
    try {
      res.write(`data: ${JSON.stringify(current)}\n\n`);
    } catch {}
  }

  const heartbeat = setInterval(() => {
    try {
      res.write(': ping\n\n');
    } catch {}
  }, 25000);

  req.on('close', () => {
    clearInterval(heartbeat);
    const set = liveProjectionClients.get(safeId);
    if (set) {
      set.delete(res);
      if (set.size === 0) liveProjectionClients.delete(safeId);
    }
  });
});

app.post('/api/live-projection', (req, res) => {
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const safeId = sanitizeDeviceId(extractDeviceId(req));
  const prev = liveProjectionStore.get(safeId);
  const { paths, db } = getDeviceDB(safeId);
  const bgUpdatedAt = db.backgroundImageMeta ? Number(db.backgroundImageMeta.updatedAt) || 0 : 0;
  const cleanSettings = body.settings && typeof body.settings === 'object' ? { ...body.settings } : {};
  delete cleanSettings.backgroundImage;

  const snapshot = {
    type: 'projection_update',
    deviceId: safeId,
    isCasting: body.isCasting !== false,
    slide: body.slide || null,
    settings: cleanSettings,
    isBlank: Boolean(body.isBlank),
    isWhite: Boolean(body.isWhite),
    isCleared: Boolean(body.isCleared),
    slideDir: typeof body.slideDir === 'string' ? body.slideDir : 'fade',
    hasBackgroundImage: Boolean(body.hasBackgroundImage || (db.backgroundImageMeta && db.backgroundImageMeta.fileName)),
    bgUpdatedAt: bgUpdatedAt,
    seq: (prev ? prev.seq : 0) + 1,
    updatedAt: Date.now(),
  };

  if (paths && !snapshot.hasBackgroundImage) {
    snapshot.hasBackgroundImage = false;
  }

  liveProjectionStore.set(safeId, snapshot);
  pushLiveProjectionEvent(safeId, snapshot);
  const viewerCount = liveProjectionClients.has(safeId) ? liveProjectionClients.get(safeId).size : 0;
  res.json({ ok: true, seq: snapshot.seq, viewerCount });
});

// List all devices that have their own separate saver file
app.get('/api/devices', (req, res) => {
  res.json({
    devices: listSavedDevices(),
  });
});

// Export a specific device's separate saved JSON file
app.get('/api/devices/:deviceId/export', (req, res) => {
  const safeId = sanitizeDeviceId(req.params.deviceId);
  if (safeId === 'default') {
    return res.status(400).json({ error: 'Invalid device ID' });
  }
  const { paths, db } = getDeviceDB(safeId);
  if (!fs.existsSync(paths.dbFile)) {
    return res.status(404).json({ error: 'Device save file not found' });
  }
  let bgDataUrl = null;
  if (db.backgroundImageMeta && db.backgroundImageMeta.fileName && db.backgroundImageMeta.mimeType) {
    const safeName = path.basename(db.backgroundImageMeta.fileName);
    const fullPath = path.resolve(paths.uploadsDir, safeName);
    if (fullPath.startsWith(paths.uploadsDir) && fs.existsSync(fullPath)) {
      try {
        const buf = fs.readFileSync(fullPath);
        bgDataUrl = `data:${db.backgroundImageMeta.mimeType};base64,${buf.toString('base64')}`;
      } catch {}
    }
  }
  const exportPayload = {
    exportedAt: new Date().toISOString(),
    deviceId: db.deviceId,
    deviceName: db.deviceName || db.deviceId,
    songs: db.songs,
    setlists: db.setlists,
    presentationSettings: Object.assign({}, db.presentationSettings || {}, bgDataUrl ? { backgroundImage: bgDataUrl } : {}),
  };
  const safeSlug = String(db.deviceName || db.deviceId)
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-|-$/g, '') || 'device';
  res.setHeader('Content-Disposition', `attachment; filename="abide-${safeSlug}.json"`);
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  return res.send(JSON.stringify(exportPayload, null, 2));
});

// Get saved background image from THIS device's disk folder
app.get('/api/background-image', (req, res) => {
  try {
    const { paths, db } = getDeviceDB(extractDeviceId(req));
    const meta = db.backgroundImageMeta;
    if (!meta || !meta.fileName || !meta.mimeType) {
      return res.json({ dataUrl: null, updatedAt: meta ? Number(meta.updatedAt) || 0 : 0 });
    }
    const safeName = path.basename(meta.fileName);
    const fullPath = path.resolve(paths.uploadsDir, safeName);
    if (!fullPath.startsWith(paths.uploadsDir) || !fs.existsSync(fullPath)) {
      return res.json({ dataUrl: null, updatedAt: 0 });
    }
    const buf = fs.readFileSync(fullPath);
    const dataUrl = `data:${meta.mimeType};base64,${buf.toString('base64')}`;
    return res.json({ dataUrl, updatedAt: Number(meta.updatedAt) || 0 });
  } catch (err) {
    console.error('Failed reading background image', err);
    return res.status(500).json({ error: 'Failed to load background image' });
  }
});

// Save or remove uploaded background image on THIS device's disk folder
app.post('/api/background-image', (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const { paths, db } = getDeviceDB(extractDeviceId(req));
    if (typeof body.deviceName === 'string' && body.deviceName.trim()) {
      db.deviceName = body.deviceName.trim().slice(0, 80);
    }

    const dataUrl = body.dataUrl;
    const now = Date.now();

    if (!dataUrl) {
      clearDeviceBackgroundFile(paths, db);
      db.backgroundImageMeta = { fileName: null, mimeType: null, updatedAt: now };
      db.serverRevision += 1;
      db.lastUpdated = now;
      saveDeviceDB(paths, db);
      return res.json({ success: true, deviceId: paths.deviceId, cleared: true, updatedAt: now });
    }

    if (typeof dataUrl !== 'string') {
      return res.status(400).json({ error: 'Invalid image payload' });
    }
    const match = /^data:(image\/(?:jpeg|png|webp|gif));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
    if (!match) {
      return res.status(400).json({ error: 'Unsupported image format. Use JPG, PNG, WebP, or GIF.' });
    }
    const mimeType = match[1];
    const ext = ALLOWED_IMG_EXT[mimeType];
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length === 0 || buffer.length > 10 * 1024 * 1024) {
      return res.status(400).json({ error: 'Image file must be under 10 MB.' });
    }

    if (!fs.existsSync(paths.uploadsDir)) {
      fs.mkdirSync(paths.uploadsDir, { recursive: true });
    }
    clearDeviceBackgroundFile(paths, db);
    const fileName = `background_image.${ext}`;
    const fullPath = path.resolve(paths.uploadsDir, fileName);
    const tmpPath = `${fullPath}.tmp`;
    fs.writeFileSync(tmpPath, buffer);
    fs.renameSync(tmpPath, fullPath);

    db.backgroundImageMeta = { fileName, mimeType, size: buffer.length, updatedAt: now };
    db.serverRevision += 1;
    db.lastUpdated = now;
    saveDeviceDB(paths, db);

    return res.json({
      success: true,
      deviceId: paths.deviceId,
      fileName,
      mimeType,
      size: buffer.length,
      updatedAt: now,
    });
  } catch (err) {
    console.error('Failed saving background image', err);
    return res.status(500).json({ error: 'Failed to save background image' });
  }
});

// Get current device's server snapshot
app.get('/api/sync', (req, res) => {
  const { paths, db } = getDeviceDB(extractDeviceId(req));
  res.json({
    deviceId: paths.deviceId,
    deviceName: db.deviceName || paths.deviceId,
    serverRevision: db.serverRevision,
    serverTime: db.lastUpdated,
    songs: db.songs,
    setlists: db.setlists,
    deletedSongIds: Object.keys(db.deletedSongs || {}),
    deletedSetlistIds: Object.keys(db.deletedSetlists || {}),
    presentationSettings: db.presentationSettings || null,
    presentationSettingsUpdatedAt: Number(db.presentationSettingsUpdatedAt) || 0,
    backgroundImageUpdatedAt: db.backgroundImageMeta ? Number(db.backgroundImageMeta.updatedAt) || 0 : 0,
    hasBackgroundImage: Boolean(db.backgroundImageMeta && db.backgroundImageMeta.fileName),
  });
});

// Merge offline client changes into THIS device's separate save file
app.post('/api/sync', (req, res) => {
  try {
    const payload = req.body && typeof req.body === 'object' ? req.body : {};
    const { paths, db } = getDeviceDB(extractDeviceId(req));
    const isBrandNewDeviceFile = !paths.isDefault && !fs.existsSync(paths.dbFile);

    if (typeof payload.deviceName === 'string' && payload.deviceName.trim()) {
      const cleanName = payload.deviceName.trim().slice(0, 80);
      if (db.deviceName !== cleanName) {
        db.deviceName = cleanName;
      }
    }

    const songs = Array.isArray(payload.songs) ? payload.songs : [];
    const setlists = Array.isArray(payload.setlists) ? payload.setlists : [];
    const deletedSongIds = Array.isArray(payload.deletedSongIds) ? payload.deletedSongIds : [];
    const deletedSetlistIds = Array.isArray(payload.deletedSetlistIds) ? payload.deletedSetlistIds : [];

    db.deletedSongs = db.deletedSongs || {};
    db.deletedSetlists = db.deletedSetlists || {};

    let modified = isBrandNewDeviceFile;
    const now = Date.now();

    if (deletedSongIds.length > 0) {
      db.songs = db.songs.filter((s) => !deletedSongIds.includes(s.id));
      for (const id of deletedSongIds) {
        if (typeof id === 'string' && id) {
          db.deletedSongs[id] = now;
        }
      }
      modified = true;
    }

    if (deletedSetlistIds.length > 0) {
      db.setlists = db.setlists.filter((sl) => !deletedSetlistIds.includes(sl.id));
      for (const id of deletedSetlistIds) {
        if (typeof id === 'string' && id) {
          db.deletedSetlists[id] = now;
        }
      }
      modified = true;
    }

    for (const clientSong of songs) {
      if (!clientSong || typeof clientSong !== 'object' || !clientSong.id) continue;
      const clientTime = Number(clientSong.updatedAt) || 0;
      const tombstoneTime = db.deletedSongs[clientSong.id] || 0;
      if (tombstoneTime > clientTime) continue;
      if (tombstoneTime > 0 && clientTime >= tombstoneTime) {
        delete db.deletedSongs[clientSong.id];
      }

      const existingIdx = db.songs.findIndex((s) => s.id === clientSong.id);
      if (existingIdx >= 0) {
        const serverTime = Number(db.songs[existingIdx].updatedAt) || 0;
        if (clientTime > serverTime) {
          db.songs[existingIdx] = clientSong;
          modified = true;
        }
      } else {
        db.songs.push(clientSong);
        modified = true;
      }
    }

    for (const clientSetlist of setlists) {
      if (!clientSetlist || typeof clientSetlist !== 'object' || !clientSetlist.id) continue;
      const clientTime = Number(clientSetlist.updatedAt) || 0;
      const tombstoneTime = db.deletedSetlists[clientSetlist.id] || 0;
      if (tombstoneTime > clientTime) continue;
      if (tombstoneTime > 0 && clientTime >= tombstoneTime) {
        delete db.deletedSetlists[clientSetlist.id];
      }

      const existingIdx = db.setlists.findIndex((sl) => sl.id === clientSetlist.id);
      if (existingIdx >= 0) {
        const serverTime = Number(db.setlists[existingIdx].updatedAt) || 0;
        if (clientTime > serverTime) {
          db.setlists[existingIdx] = clientSetlist;
          modified = true;
        }
      } else {
        db.setlists.push(clientSetlist);
        modified = true;
      }
    }

    if (payload.presentationSettings && typeof payload.presentationSettings === 'object') {
      const clientSettingsTime = Number(payload.presentationSettingsUpdatedAt) || 0;
      const serverSettingsTime = Number(db.presentationSettingsUpdatedAt) || 0;
      if (clientSettingsTime > serverSettingsTime) {
        const cleanSettings = { ...payload.presentationSettings };
        delete cleanSettings.backgroundImage;
        db.presentationSettings = cleanSettings;
        db.presentationSettingsUpdatedAt = clientSettingsTime;
        modified = true;
      }
    }

    if (modified) {
      db.serverRevision += 1;
      db.lastUpdated = now;
      saveDeviceDB(paths, db);
    }

    res.json({
      success: true,
      deviceId: paths.deviceId,
      deviceName: db.deviceName || paths.deviceId,
      serverRevision: db.serverRevision,
      serverTime: db.lastUpdated,
      songs: db.songs,
      setlists: db.setlists,
      deletedSongIds: Object.keys(db.deletedSongs),
      deletedSetlistIds: Object.keys(db.deletedSetlists),
      presentationSettings: db.presentationSettings || null,
      presentationSettingsUpdatedAt: Number(db.presentationSettingsUpdatedAt) || 0,
      backgroundImageUpdatedAt: db.backgroundImageMeta ? Number(db.backgroundImageMeta.updatedAt) || 0 : 0,
      hasBackgroundImage: Boolean(db.backgroundImageMeta && db.backgroundImageMeta.fileName),
    });
  } catch (err) {
    console.error('Sync error:', err);
    res.status(500).json({ error: 'Failed to process sync', details: err && err.message ? err.message : 'Unknown error' });
  }
});

// Serve static files from dist/ in production if available, else pure HTML/CSS/JS root
const distPath = path.resolve(__dirname, 'dist');
const useDist = process.env.NODE_ENV === 'production' && fs.existsSync(path.join(distPath, 'index.html'));

if (useDist) {
  app.use(express.static(distPath));
  app.get('*', (req, res) => {
    if (req.path.startsWith('/api/')) {
      return res.status(404).json({ error: 'Not found' });
    }
    res.sendFile(path.join(distPath, 'index.html'));
  });
} else {
  app.use(express.static(path.resolve(__dirname, 'public'), { index: false }));
  app.use('/js', express.static(path.resolve(__dirname, 'js'), { index: false }));
  app.get('/styles.css', (req, res) => {
    res.sendFile(path.resolve(__dirname, 'styles.css'));
  });
  app.get('/index.html', (req, res) => {
    res.sendFile(path.resolve(__dirname, 'index.html'));
  });
  app.get('*', (req, res) => {
    if (req.path.startsWith('/api/')) {
      return res.status(404).json({ error: 'Not found' });
    }
    res.sendFile(path.resolve(__dirname, 'index.html'));
  });
}

httpServer.listen(PORT, '0.0.0.0', () => {
  console.log(`ABIDE Worship Server running at http://0.0.0.0:${PORT}`);
});
