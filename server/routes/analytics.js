import crypto from 'node:crypto';
import { Router } from 'express';
import { getDb } from '../db/database.js';
import { resolvePatientFromRequest } from './patientAuth.js';
import { createSlidingWindowRateLimiter, getClientIp } from '../utils/rateLimiter.js';
import {
  clampDurationSeconds,
  clampPagesViewed,
  classifyTrafficSource,
  detectDeviceType,
  formatLocationHint,
  sanitizePagePath,
} from '../utils/analyticsLogic.js';

const router = Router();

const visitLimiter = createSlidingWindowRateLimiter({
  windowMs: 5 * 60 * 1000,
  maxRequests: 120,
});

function hashVisitorKey(rawKey, req) {
  const clean = String(rawKey || '').trim().slice(0, 128);
  const seed = clean || `${getClientIp(req)}|${String(req.headers?.['user-agent'] || '').slice(0, 120)}`;
  return crypto.createHash('sha256').update(seed).digest('hex').slice(0, 32);
}

router.post('/visit', (req, res) => {
  const rate = visitLimiter.consume(`visit:${getClientIp(req)}`);
  if (!rate.allowed) {
    return res.status(429).json({ error: 'Too many analytics requests.' });
  }

  try {
    const landingPath = sanitizePagePath(req.body?.path || '/');
    if (!landingPath) {
      return res.json({ ignored: true });
    }

    const db = getDb();
    const patient = resolvePatientFromRequest(req, db);
    const visitorType = patient ? 'patient' : 'visitor';
    const patientName = patient ? String(patient.fullName || '').slice(0, 80) : null;

    const { sourceLabel, referrerHost } = classifyTrafficSource(
      req.body?.referrer,
      req.body?.utmSource,
      req.headers?.host || ''
    );
    const locationHint = formatLocationHint(req.headers, req.body?.timezone);
    const deviceType = detectDeviceType(req.headers?.['user-agent']);
    const visitorKey = hashVisitorKey(req.body?.visitorKey, req);

    const id = crypto.randomUUID();
    const nowIso = new Date().toISOString();

    db.prepare(
      `
      INSERT INTO website_visits (
        id, visitor_key, visitor_type, patient_name, source_label, referrer_host,
        location_hint, landing_path, last_path, pages_viewed, duration_seconds,
        device_type, booked_appointment, started_at, last_seen_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 0, ?, 0, ?, ?)
    `
    ).run(
      id,
      visitorKey,
      visitorType,
      patientName,
      sourceLabel,
      referrerHost,
      locationHint,
      landingPath,
      landingPath,
      deviceType,
      nowIso,
      nowIso
    );

    return res.status(201).json({ visitId: id });
  } catch {
    return res.status(500).json({ error: 'Unable to record visit.' });
  }
});

router.post('/heartbeat', (req, res) => {
  const rate = visitLimiter.consume(`hb:${getClientIp(req)}`);
  if (!rate.allowed) {
    return res.status(429).json({ error: 'Too many analytics updates.' });
  }

  try {
    const visitId = String(req.body?.visitId || '').trim();
    if (!/^[0-9a-f-]{36}$/i.test(visitId)) {
      return res.status(400).json({ error: 'Invalid visit identifier.' });
    }

    const db = getDb();
    const existing = db
      .prepare('SELECT id, duration_seconds, pages_viewed, visitor_type, patient_name, booked_appointment FROM website_visits WHERE id = ?')
      .get(visitId);

    if (!existing) {
      return res.status(404).json({ error: 'Visit session not found.' });
    }

    const lastPath = sanitizePagePath(req.body?.path || '/');
    const nextDuration = Math.max(
      Number(existing.duration_seconds || 0),
      clampDurationSeconds(req.body?.durationSeconds)
    );
    const nextPages = Math.max(
      Number(existing.pages_viewed || 1),
      clampPagesViewed(req.body?.pagesViewed)
    );

    const patient = resolvePatientFromRequest(req, db);
    const visitorType = patient ? 'patient' : existing.visitor_type;
    const patientName = patient ? String(patient.fullName || '').slice(0, 80) : existing.patient_name;
    const bookedAppointment = existing.booked_appointment || req.body?.bookedAppointment ? 1 : 0;
    const nowIso = new Date().toISOString();

    db.prepare(
      `
      UPDATE website_visits
      SET last_path = COALESCE(?, last_path),
          pages_viewed = ?,
          duration_seconds = ?,
          visitor_type = ?,
          patient_name = ?,
          booked_appointment = ?,
          last_seen_at = ?
      WHERE id = ?
    `
    ).run(
      lastPath,
      nextPages,
      nextDuration,
      visitorType,
      patientName,
      bookedAppointment,
      nowIso,
      visitId
    );

    return res.json({ ok: true });
  } catch {
    return res.status(500).json({ error: 'Unable to update visit duration.' });
  }
});

export default router;
