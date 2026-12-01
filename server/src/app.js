import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'url';
import { dirname, join, resolve } from 'path';
import { existsSync } from 'fs';

import { setupRoutes } from './routes/index.js';
import { errorHandler } from './middleware/errorHandler.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

// Try several candidate paths for client/dist — works both locally and on cloud hosts
const DIST_CANDIDATES = [
  join(__dirname, '..', '..', 'client', 'dist'),   // server/src → server → repo root → client/dist
  join(__dirname, '..', '..', '..', 'client', 'dist'),
  resolve(process.cwd(), '..', 'client', 'dist'),
  resolve(process.cwd(), 'client', 'dist'),
];

export const DIST = DIST_CANDIDATES.find(p => existsSync(p));

export const app = express();

app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));

// Browser direct navigation helper:
// If a user navigates to /api or /api/students in their browser URL bar (text/html without auth),
// seamlessly redirect them to the corresponding frontend UI page.
app.use('/api', (req, res, next) => {
  const isBrowserNav = req.method === 'GET'
    && (req.headers.accept || '').includes('text/html')
    && !req.headers.authorization
    && !req.xhr;
  if (isBrowserNav) {
    const uiPath = req.path === '/' || req.path === '' ? '/' : req.path;
    return res.redirect(uiPath);
  }
  next();
});

// Setup all API routes (both /api and /api/v1)
setupRoutes(app);

// ── Serve React frontend ──────────────────────────────────────────────────
if (DIST) {
  app.use(express.static(DIST, {
    setHeaders: (res, filePath) => {
      if (filePath.endsWith('.html')) {
        res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
        res.setHeader('Pragma', 'no-cache');
        res.setHeader('Expires', '0');
      }
    }
  }));
  app.get('*', (req, res) => {
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    res.sendFile(join(DIST, 'index.html'));
  });
  console.log('📦  Serving frontend from', DIST);
} else {
  console.warn('⚠️   client/dist not found — API-only mode. Run npm run build first.');
}

// Global error handling middleware
app.use(errorHandler);

export default app;

