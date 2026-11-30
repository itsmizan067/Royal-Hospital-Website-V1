import cors from 'cors';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { HOSPITAL_INFO } from './data/seed.js';
import appointmentsRouter from './routes/appointments.js';
import doctorsRouter from './routes/doctors.js';
import inquiriesRouter from './routes/inquiries.js';
import journalRouter from './routes/journal.js';
import servicesRouter from './routes/services.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'royal-hospital-api' });
});

app.get('/api/hospital', (_req, res) => {
  res.json(HOSPITAL_INFO);
});

app.use('/api/doctors', doctorsRouter);
app.use('/api/services', servicesRouter);
app.use('/api/appointments', appointmentsRouter);
app.use('/api/inquiries', inquiriesRouter);
app.use('/api/journal', journalRouter);

if (process.env.NODE_ENV === 'production') {
  const clientDist = path.join(__dirname, '..', 'client', 'dist');
  app.use(express.static(clientDist));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Royal Ultrasound & Hospital API listening on http://localhost:${PORT}`);
});
