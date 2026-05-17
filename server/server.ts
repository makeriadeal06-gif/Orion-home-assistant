import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from "@google/genai";

dotenv.config();

// Helpers
const __dirname = path.resolve();

// Gemini Setup
const genAI = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
});

async function startServer() {
  console.log('--- ORION CORE BOOTSTRAP ---');
  console.log(`[WORKING DIRECTORY] ${process.cwd()}`);
  console.log(`[DIRNAME] ${__dirname}`);
  console.log(`[NODE_ENV] ${process.env.NODE_ENV}`);
  console.log(`[PROCESS_CWD] ${process.cwd()}`);
  
  const app = express();
  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: { origin: '*' },
  });

  app.use(cors());
  app.use(express.json());

  // Logging Middleware for debugging API routes
  app.use((req, res, next) => {
    console.log(`[API_REQ] ${req.method} ${req.url}`);
    next();
  });

  // --- API Routes ---
  
  // Mock Auth State
  let isLinked = false;
  let lastSync = 0;

  app.get('/api/auth/status', (req, res) => {
    res.json({ linked: isLinked, lastSync });
  });

  app.get('/api/auth/google/login', (req, res) => {
    const redirectUri = req.query.redirectUri as string;
    
    // Construct real Google OAuth URL
    const params = new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID || 'mock_client_id',
      redirect_uri: redirectUri,
      response_type: 'code',
      scope: 'openid email profile', // Removed homegraph as requested
      access_type: 'offline',
      prompt: 'consent'
    });

    const url = `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
    res.json({ url });
  });

  app.get(['/api/auth/google/callback', '/api/auth/google/callback/'], (req, res) => {
    console.log('[AUTH_CALLBACK] Hit successfully');
    isLinked = true;
    lastSync = Date.now();
    res.send(`
      <html>
        <body style="background: #000; color: #06b6d4; font-family: monospace; display: flex; align-items: center; justify-content: center; height: 100vh; overflow: hidden;">
          <div style="text-align: center;">
            <h1 style="font-size: 3rem; margin-bottom: 0;">LINK_SUCCESS</h1>
            <p style="opacity: 0.5;">SECURE_HANDSHAKE_COMPLETE</p>
            <script>
              if (window.opener) {
                window.opener.postMessage({ type: 'GOOGLE_AUTH_SUCCESS' }, '*');
                setTimeout(() => window.close(), 1500);
              } else {
                document.body.innerHTML += '<p style="color:red">No opener found. Closing in 5s...</p>';
                setTimeout(() => window.close(), 5000);
              }
            </script>
          </div>
        </body>
      </html>
    `);
  });

  // Diagnostic catch-all for auth
  app.all('/api/auth/google/*', (req, res) => {
    console.warn(`[AUTH_DIAGNOSTIC] Fallback hit for ${req.method} ${req.url}`);
    res.status(404).json({ 
      error: 'ROUTE_NOT_FOUND', 
      path: req.url, 
      method: req.method,
      tip: 'Check trailing slashes or method'
    });
  });

  app.post('/api/auth/logout', (req, res) => {
    isLinked = false;
    res.json({ success: true });
  });

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: Date.now() });
  });

  app.post('/api/orion/process', async (req, res) => {
    const { prompt } = req.body;
    try {
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      const result = await model.generateContent(prompt);
      const response = await result.response;
      res.json({ response: response.text() });
    } catch (error) {
      console.error('Gemini Error:', error);
      res.status(500).json({ error: 'Gemini processing failed' });
    }
  });

  // --- Socket Logic ---
  io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);
    const statsInterval = setInterval(() => {
      socket.emit('systemStats', {
        cpu: Math.random() * 100,
        memory: Math.random() * 100,
        timestamp: Date.now()
      });
    }, 2000);

    socket.on('disconnect', () => {
      clearInterval(statsInterval);
      console.log('Client disconnected:', socket.id);
    });
  });

  // --- Vite Middleware ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const PORT = 3000;
  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`ORION CORE (Hybrid) running at http://localhost:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Failed to start server:', err);
});
