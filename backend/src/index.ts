import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import { getAllJobs, assignJob } from './jobs';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: { origin: 'http://localhost:4200', methods: ['GET', 'POST', 'PATCH'] },
});

app.use(cors({ origin: 'http://localhost:4200' }));
app.use(express.json());

app.get('/api/jobs', (_req, res) => {
  res.json(getAllJobs());
});

app.patch('/api/jobs/:id', (req, res) => {
  if (req.query['fail'] === 'true') {
    return res.status(500).json({ error: 'Simulated failure' });
  }
  const { technicianId } = req.body as { technicianId: string };
  const updated = assignJob(req.params['id'], technicianId);
  if (!updated) return res.status(404).json({ error: 'Job not found' });
  io.emit('job:updated', updated);
  return res.json(updated);
});

httpServer.listen(3000, () => {
  console.log('Backend listening on http://localhost:3000');
});
