import { Router } from 'express';
import { generateReference, readDb, writeDb } from '../store/jsonStore.js';

const router = Router();

router.post('/', async (req, res) => {
  const {
    careMode = 'doctor',
    doctorSlug,
    doctorName,
    specialty,
    visitPreference = 'In-person hospital visit',
    preferredDate,
    preferredTime = 'Morning',
    patientName,
    patientPhone,
    patientAge,
    notes = '',
  } = req.body;

  if (!patientName?.trim() || !patientPhone?.trim() || !preferredDate?.trim()) {
    return res.status(400).json({
      error: 'Patient name, phone number, and preferred date are required.',
    });
  }

  const db = await readDb();
  const reference = generateReference('RYL');
  const appointment = {
    reference,
    status: 'Pending confirmation',
    careMode,
    doctorSlug: doctorSlug || null,
    doctorName: doctorName || null,
    specialty: specialty || null,
    visitPreference,
    preferredDate,
    preferredTime,
    patientName: patientName.trim(),
    patientPhone: patientPhone.trim(),
    patientAge: patientAge || '',
    notes: notes.trim(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  db.appointments.push(appointment);
  await writeDb(db);

  return res.status(201).json(appointment);
});

router.get('/:reference', async (req, res) => {
  const db = await readDb();
  const ref = req.params.reference.trim().toUpperCase();
  const appointment = db.appointments.find((a) => a.reference === ref);

  if (!appointment) {
    return res.status(404).json({ error: 'Appointment request not found.' });
  }
  return res.json(appointment);
});

router.patch('/:reference', async (req, res) => {
  const db = await readDb();
  const ref = req.params.reference.trim().toUpperCase();
  const index = db.appointments.findIndex((a) => a.reference === ref);

  if (index === -1) {
    return res.status(404).json({ error: 'Appointment request not found.' });
  }

  const { action, preferredDate, preferredTime, reason } = req.body;
  const current = db.appointments[index];

  if (action === 'cancel') {
    db.appointments[index] = {
      ...current,
      status: 'Cancellation requested',
      cancellationReason: reason || 'Patient requested cancellation',
      updatedAt: new Date().toISOString(),
    };
  } else if (action === 'change') {
    db.appointments[index] = {
      ...current,
      status: 'Change requested',
      preferredDate: preferredDate || current.preferredDate,
      preferredTime: preferredTime || current.preferredTime,
      changeReason: reason || '',
      updatedAt: new Date().toISOString(),
    };
  } else {
    return res.status(400).json({ error: 'Invalid action. Use "change" or "cancel".' });
  }

  await writeDb(db);
  return res.json(db.appointments[index]);
});

export default router;
