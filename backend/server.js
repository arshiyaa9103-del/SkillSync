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

// Normalize URLs so trailing slashes do not cause CORS mismatches.
const normalizeOrigin = (url) => {
  try {
    return new URL(url).origin;
  } catch {
    return null;
  }
};

// Read production frontend URLs from Render environment variables.
// Multiple URLs can be comma-separated in CLIENT_URL.
const configuredOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map((url) => normalizeOrigin(url.trim()))
  .filter(Boolean);

// Vercel deployment URLs, when available.
const vercelOrigins = [
  process.env.VERCEL_URL && `https://${process.env.VERCEL_URL}`,
  process.env.VERCEL_PROJECT_PRODUCTION_URL &&
  `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`,
  process.env.VERCEL_BRANCH_URL &&
  `https://${process.env.VERCEL_BRANCH_URL}`
]
  .map(normalizeOrigin)
  .filter(Boolean);

// All explicitly permitted origins.
const allowedOrigins = new Set([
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
].map(normalizeOrigin).filter(Boolean));

// CORS configuration
app.use(cors((req, callback) => {
  const origin = req.header('Origin');

  // Allow requests without an Origin header (curl, Postman, mobile apps).
  if (!origin) {
    return callback(null, {
      origin: true,
      credentials: true
    });
  }

  const normalizedOrigin = normalizeOrigin(origin);

  if (!normalizedOrigin) {
    return callback(
      new Error(`CORS: Invalid origin "${origin}"`)
    );
  }

  const requestHost =
    req.header('x-forwarded-host') || req.header('host');

  let isSameOrigin = false;

  if (requestHost) {
    try {
      isSameOrigin =
        new URL(normalizedOrigin).host.toLowerCase() ===
        requestHost.split(',')[0].trim().toLowerCase();
    } catch {
      isSameOrigin = false;
    }
  }

  const isLocalhost =
    /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(
      normalizedOrigin
    );

  // Allow all SkillSync Vercel production and preview deployment URLs
  const isVercelDeployment =
    /^https:\/\/skill-sync(-[a-z0-9-]+)?\.vercel\.app$/i.test(
      normalizedOrigin
    );

  const isAllowed = allowedOrigins.has(normalizedOrigin);

  if (isSameOrigin || isLocalhost || isVercelDeployment || isAllowed) {
    return callback(null, {
      origin: true,
      credentials: true
    });
  }

  console.warn(`CORS blocked origin: ${origin}`);

  return callback(
    new Error(`CORS: Origin "${origin}" not allowed`)
  );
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
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString()
  });
});

// Return JSON 404 for unknown API routes
app.use('/api/*', (req, res) => {
  res.status(404).json({
    error: `API route not found: ${req.method} ${req.originalUrl}`
  });
});

// Serve built React frontend in standalone deployment.
// Vercel handles frontend static files separately.
const frontendDistPath = path.join(__dirname, '../frontend/dist');
const frontendIndexPath = path.join(frontendDistPath, 'index.html');

if (!process.env.VERCEL && fs.existsSync(frontendIndexPath)) {
  app.use(express.static(frontendDistPath));

  // SPA fallback for React Router.
  app.get('*', (req, res) => {
    res.sendFile(frontendIndexPath);
  });
}

// Start Express server when running standalone.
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