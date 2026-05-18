import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from "@google/genai";
import { backendMqttManager } from './mqtt/MqttManager';
import { triggerCmdService } from './services/TriggerCMDService';
import { authService } from './services/AuthService';
import { nodeService } from './services/NodeService';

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
    pingInterval: 10000,
    pingTimeout: 5000,
  });

  // Initialize Backend MQTT
  backendMqttManager.init(io);
  triggerCmdService.init(io);

  app.use(cors());
  app.use(express.json());

  // Logging Middleware for debugging API routes
  app.use((req, res, next) => {
    console.log(`[API_REQ] ${req.method} ${req.url}`);
    next();
  });

  // --- API Routes ---
  
  app.get('/api/auth/status', (req, res) => {
    res.json(authService.getStatus());
  });

  app.post('/api/auth/session', (req, res) => {
    const { isAuthenticated } = req.body;
    authService.setAuthenticated(isAuthenticated);
    res.json({ success: true });
  });

  app.post('/api/auth/logout', (req, res) => {
    authService.setAuthenticated(false);
    res.json({ success: true });
  });

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: Date.now() });
  });

  // GOOGLE HOME ECOSYSTEM (PASSIVE DISCOVERY)
  app.get('/api/google-home/ecosystem', (req, res) => {
    // Simulated discovery data from ecosystem mapping
    const devices = [
      {
        id: 'gh_light_01',
        name: 'Living Room Light',
        type: 'LIGHT',
        room: 'Living Room',
        status: 'ONLINE',
        activity: 'IDLE',
        lastSeen: Date.now(),
        traits: {
          brightness: { name: 'brightness', value: 80, updatedAt: Date.now() },
          color: { name: 'color', value: '#FFFFFF', updatedAt: Date.now() }
        },
        metadata: { manufacturer: 'Philips', model: 'Hue White' }
      },
      {
        id: 'gh_tv_01',
        name: 'Main TV',
        type: 'TV',
        room: 'Living Room',
        status: 'ONLINE',
        activity: 'ACTIVE',
        lastSeen: Date.now(),
        traits: {
          volume: { name: 'volume', value: 25, updatedAt: Date.now() },
          activeApp: { name: 'activeApp', value: 'Youtube', updatedAt: Date.now() }
        },
        metadata: { manufacturer: 'Samsung', model: 'QLED 4K' }
      },
      {
        id: 'gh_outlet_01',
        name: 'Coffee Maker',
        type: 'OUTLET',
        room: 'Kitchen',
        status: 'OFFLINE',
        activity: 'UNKNOWN',
        lastSeen: Date.now() - 3600000,
        traits: {
          power: { name: 'power', value: false, updatedAt: Date.now() }
        },
        metadata: { manufacturer: 'TP-Link', model: 'Kasa Smart' }
      },
      {
        id: 'gh_speaker_01',
        name: 'Kitchen Speaker',
        type: 'SPEAKER',
        room: 'Kitchen',
        status: 'ONLINE',
        activity: 'IDLE',
        lastSeen: Date.now(),
        traits: {
          volume: { name: 'volume', value: 40, updatedAt: Date.now() }
        },
        metadata: { manufacturer: 'Google', model: 'Nest Mini' }
      }
    ];

    res.json(devices);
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

    // Initial Status Push
    socket.emit('mqtt:status', { 
      connected: (backendMqttManager as any).connected, 
      timestamp: Date.now() 
    });

    socket.emit('trigger:devices', triggerCmdService.getDevices());

    // --- Distributed Node Logic ---
    socket.on('node:heartbeat', (node) => {
      nodeService.updateNode(node);
      io.emit('node:sync', nodeService.getAllNodes());
    });

    socket.on('sync:event', (data) => {
      socket.broadcast.emit('sync:event', data);
    });

    socket.on('mqtt:publish', ({ topic, message }) => {
      backendMqttManager.publish(topic, message);
    });

    socket.on('trigger:execute', ({ deviceId }) => {
      triggerCmdService.execute(deviceId);
    });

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

  // Background Node Cleanup
  setInterval(() => {
    nodeService.getAllNodes(); // Triggers internal cleanup
    io.emit('node:sync', nodeService.getAllNodes());
  }, 10000);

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
