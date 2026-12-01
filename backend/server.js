import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

import authRoutes from './routes/authRoutes.js';
import hackathonRoutes from './routes/hackathonRoutes.js';
import teamRoutes from './routes/teamRoutes.js';
import studentRoutes from './routes/studentRoutes.js';
import skillRoutes from './routes/skillRoutes.js';
import chatRoutes from './routes/chatRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '.env') });
dotenv.config({ path: path.join(__dirname, '../.env') });

const app = express();
const PORT = process.env.PORT || 5001;

// Allowed origins: same-origin, CLIENT_URL in production, Vercel deployment URLs, or local dev ports
const configuredOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map((url) => url.trim().replace(/\/+$/, ''))
  .filter(Boolean);

const vercelOrigins = [
  process.env.VERCEL_URL && `https://${process.env.VERCEL_URL}`,
  process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`,
  process.env.VERCEL_BRANCH_URL && `https://${process.env.VERCEL_BRANCH_URL}`
].filter(Boolean);

const allowedOrigins = [
  ...configuredOrigins,
  ...vercelOrigins,
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5174',
  'http://localhost:5175',
  'http://127.0.0.1:5175',
  'http://localhost:3000',
  'http://127.0.0.1:3000'
];

app.use(cors((req, callback) => {
  const origin = req.header('Origin');
  // Allow requests with no origin (mobile apps, curl, Postman)
  if (!origin) return callback(null, { origin: true, credentials: true });

  let originHost = '';
  try {
    originHost = new URL(origin).host;
  } catch {
    return callback(new Error(`CORS: Invalid origin "${origin}"`));
  }

  const requestHost = req.header('x-forwarded-host') || req.header('host');
  const isSameOrigin = Boolean(requestHost && originHost === requestHost);
  const isLocalhost = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
  const isAllowed = allowedOrigins.includes(origin.replace(/\/+$/, ''));

  if (isSameOrigin || isLocalhost || isAllowed) {
    return callback(null, { origin: true, credentials: true });
  }
  return callback(new Error(`CORS: Origin "${origin}" not allowed`));
}));
app.use(express.json());

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/hackathons', hackathonRoutes);
app.use('/api/teams', teamRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/skills', skillRoutes);
app.use('/api/chat', chatRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// Return JSON 404 for unknown API routes
app.use('/api/*', (req, res) => {
  res.status(404).json({ error: `API route not found: ${req.method} ${req.originalUrl}` });
});

// Serve built React frontend in standalone / unified deployment (Vercel handles static files directly)
const frontendDistPath = path.join(__dirname, '../frontend/dist');
const frontendIndexPath = path.join(frontendDistPath, 'index.html');

if (!process.env.VERCEL && fs.existsSync(frontendIndexPath)) {
  app.use(express.static(frontendDistPath));

  // SPA fallback for React Router client-side routes
  app.get('*', (req, res) => {
    res.sendFile(frontendIndexPath);
  });
}

// Start Express Server when running standalone (not in Vercel serverless)
if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`🚀 SkillSync Server running at http://localhost:${PORT}`);
    console.log(`📡 API Endpoints active at http://localhost:${PORT}/api/`);
    if (fs.existsSync(frontendIndexPath)) {
      console.log(`🌐 Serving frontend build from ${frontendDistPath}`);
    }
  });
}

export default app;
