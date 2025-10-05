import http from 'http';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { Server as SocketIOServer } from 'socket.io';
import landmarksRouter from './routes/landmarks';
import geocodeRouter from './routes/geocode';
import routeRouter from './routes/route';
import { initSockets } from './sockets';

const app = express();
app.use(cors());
app.use(express.json());

// Health
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// Routers
app.use('/api/landmarks', landmarksRouter);
app.use('/api/geocode', geocodeRouter);
app.use('/api/route', routeRouter);

const server = http.createServer(app);
const io = new SocketIOServer(server, { cors: { origin: '*' } });
initSockets(io);

const PORT = process.env.PORT ? Number(process.env.PORT) : 4000;

async function start() {
  const mongoUri = process.env.MONGODB_URI || '';
  if (!mongoUri) {
    console.warn('MONGODB_URI not set. Landmark CRUD will fail until configured.');
  } else {
    try {
      await mongoose.connect(mongoUri);
      console.log('Connected to MongoDB');
    } catch (err) {
      console.error('MongoDB connection failed:', err);
    }
  }

  server.listen(PORT, () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Server failed to start', err);
  process.exit(1);
});
