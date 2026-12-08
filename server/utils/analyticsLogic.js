const MAX_DURATION_SECONDS = 14400; // 4 hours cap per single visit session
const MAX_PAGES_VIEWED = 200;

const KNOWN_SOURCES = [
  { match: /(^|\.)google\./i, label: 'Google Search' },
  { match: /(^|\.)bing\.com$/i, label: 'Bing Search' },
  { match: /(^|\.)duckduckgo\.com$/i, label: 'DuckDuckGo' },
  { match: /(^|\.)yahoo\.com$/i, label: 'Yahoo Search' },
  { match: /(^|\.)facebook\.com$|(^|\.)fb\.com$|(^|\.)m\.facebook\.com$|(^|\.)l\.facebook\.com$/i, label: 'Facebook' },
  { match: /(^|\.)instagram\.com$/i, label: 'Instagram' },
  { match: /(^|\.)youtube\.com$|(^|\.)youtu\.be$/i, label: 'YouTube' },
  { match: /(^|\.)whatsapp\.com$|(^|\.)wa\.me$/i, label: 'WhatsApp' },
  { match: /(^|\.)linkedin\.com$/i, label: 'LinkedIn' },
  { match: /(^|\.)t\.co$|(^|\.)x\.com$|(^|\.)twitter\.com$/i, label: 'X / Twitter' },
];

const TIMEZONE_REGIONS = {
  'Asia/Dhaka': 'Bangladesh (Dhaka Time)',
  'Asia/Kolkata': 'India',
  'Asia/Dubai': 'UAE',
  'Asia/Riyadh': 'Saudi Arabia',
  'Asia/Singapore': 'Singapore',
  'Asia/Kuala_Lumpur': 'Malaysia',
  'Europe/London': 'United Kingdom',
  'America/New_York': 'United States (East)',
  'America/Los_Angeles': 'United States (West)',
};

const COUNTRY_NAMES = {
  BD: 'Bangladesh',
  IN: 'India',
  US: 'United States',
  GB: 'United Kingdom',
  SA: 'Saudi Arabia',
  AE: 'UAE',
  MY: 'Malaysia',
  SG: 'Singapore',
  CA: 'Canada',
  AU: 'Australia',
};

function cleanPlainText(value, maxLen = 80) {
  return String(value || '')
    .replace(/[\u0000-\u001F\u007F<>]/g, '')
    .trim()
    .slice(0, maxLen);
}

export function sanitizePagePath(rawPath) {
  const cleaned = cleanPlainText(rawPath, 160).split(/[?#]/)[0];
  if (!cleaned || !cleaned.startsWith('/')) return '/';
  const normalized = cleaned.replace(/\/{2,}/g, '/');
  if (normalized === '/admin' || normalized.startsWith('/admin/')) {
    return null;
  }
  return normalized.slice(0, 120);
}

export function clampDurationSeconds(rawSeconds) {
  const num = Math.round(Number(rawSeconds));
  if (!Number.isFinite(num) || num < 0) return 0;
  return Math.min(num, MAX_DURATION_SECONDS);
}

export function clampPagesViewed(rawPages) {
  const num = Math.round(Number(rawPages));
  if (!Number.isFinite(num) || num < 1) return 1;
  return Math.min(num, MAX_PAGES_VIEWED);
}

export function detectDeviceType(userAgent) {
  const ua = String(userAgent || '').toLowerCase();
  if (!ua) return 'Desktop';
  if (/ipad|tablet|playbook|silk|(android(?!.*mobile))/i.test(ua)) return 'Tablet';
  if (/mobile|iphone|ipod|android|blackberry|iemobile|opera mini/i.test(ua)) return 'Mobile';
  return 'Desktop';
}

export function classifyTrafficSource(referrer, utmSource, ownHost = '') {
  const cleanUtm = cleanPlainText(utmSource, 50).toLowerCase();
  if (cleanUtm) {
    if (cleanUtm.includes('facebook') || cleanUtm === 'fb') {
      return { sourceLabel: 'Facebook', referrerHost: 'facebook.com' };
    }
    if (cleanUtm.includes('google')) {
      return { sourceLabel: 'Google Search', referrerHost: 'google.com' };
    }
    if (cleanUtm.includes('whatsapp') || cleanUtm === 'wa') {
      return { sourceLabel: 'WhatsApp', referrerHost: 'whatsapp.com' };
    }
    if (cleanUtm.includes('instagram') || cleanUtm === 'ig') {
      return { sourceLabel: 'Instagram', referrerHost: 'instagram.com' };
    }
    if (cleanUtm.includes('youtube') || cleanUtm === 'yt') {
      return { sourceLabel: 'YouTube', referrerHost: 'youtube.com' };
    }
    return {
      sourceLabel: cleanUtm.charAt(0).toUpperCase() + cleanUtm.slice(1),
      referrerHost: cleanUtm,
    };
  }

  const rawRef = cleanPlainText(referrer, 300);
  if (!rawRef) {
    return { sourceLabel: 'Direct Visit', referrerHost: '' };
  }

  try {
    const parsed = new URL(rawRef);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return { sourceLabel: 'Direct Visit', referrerHost: '' };
    }
    const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
    const normalizedOwn = cleanPlainText(ownHost, 120)
      .toLowerCase()
      .split(':')[0]
      .replace(/^www\./, '');
    if (!host || (normalizedOwn && host === normalizedOwn)) {
      return { sourceLabel: 'Direct Visit', referrerHost: '' };
    }
    for (const rule of KNOWN_SOURCES) {
      if (rule.match.test(host)) {
        return { sourceLabel: rule.label, referrerHost: host };
      }
    }
    return { sourceLabel: host.slice(0, 60), referrerHost: host.slice(0, 80) };
  } catch {
    return { sourceLabel: 'Direct Visit', referrerHost: '' };
  }
}

export function formatLocationHint(headers = {}, clientTimezone = '') {
  const city = cleanPlainText(
    headers['x-appengine-city'] || headers['x-vercel-ip-city'] || headers['cf-ipcity'] || '',
    40
  );
  const countryCode = cleanPlainText(
    headers['cf-ipcountry'] || headers['x-appengine-country'] || headers['x-vercel-ip-country'] || '',
    6
  ).toUpperCase();

  const countryName = COUNTRY_NAMES[countryCode] || (countryCode && countryCode !== 'ZZ' ? countryCode : '');

  if (city && countryName) {
    return `${city}, ${countryName}`;
  }
  if (countryName) {
    return countryName;
  }

  const tz = cleanPlainText(clientTimezone, 50);
  if (tz && TIMEZONE_REGIONS[tz]) {
    return TIMEZONE_REGIONS[tz];
  }
  if (tz && /^[A-Za-z_]+\/[A-Za-z0-9_+-]+$/.test(tz)) {
    const parts = tz.split('/');
    return `${parts[parts.length - 1].replace(/_/g, ' ')} (${parts[0]})`;
  }
  return 'Bangladesh (Local)';
}

export function getDhakaDateKey(isoOrDate = new Date()) {
  const d = isoOrDate instanceof Date ? isoOrDate : new Date(isoOrDate);
  if (Number.isNaN(d.getTime())) return '';
  // Shift to Asia/Dhaka (UTC+6) so daily counts align with Bangladesh hospital day
  const dhaka = new Date(d.getTime() + 6 * 60 * 60 * 1000);
  return dhaka.toISOString().slice(0, 10);
}

export function aggregateVisitAnalytics(visits = [], appointments = [], { now = new Date() } = {}) {
  const todayKey = getDhakaDateKey(now);
  const safeVisits = Array.isArray(visits) ? visits : [];
  const safeAppts = Array.isArray(appointments) ? appointments : [];

  const todayUniqueSet = new Set();
  const overallUniqueSet = new Set();

  let todayVisits = 0;
  let todayDurationSum = 0;
  let totalDurationSum = 0;
  let maxDurationSeconds = 0;

  let patientVisits = 0;
  let patientDurationSum = 0;
  let guestVisits = 0;
  let guestDurationSum = 0;

  const sourceMap = new Map();
  const locationMap = new Map();

  for (const v of safeVisits) {
    const dur = clampDurationSeconds(v.duration_seconds ?? v.durationSeconds ?? 0);
    const visitorKey = String(v.visitor_key ?? v.visitorKey ?? v.id ?? '');
    const startedAt = v.started_at ?? v.startedAt ?? '';
    const vType = (v.visitor_type ?? v.visitorType) === 'patient' ? 'patient' : 'visitor';
    const source = cleanPlainText(v.source_label ?? v.sourceLabel ?? 'Direct Visit', 60) || 'Direct Visit';
    const location = cleanPlainText(v.location_hint ?? v.locationHint ?? 'Bangladesh', 60) || 'Bangladesh';

    if (visitorKey) overallUniqueSet.add(visitorKey);
    totalDurationSum += dur;
    if (dur > maxDurationSeconds) maxDurationSeconds = dur;

    if (getDhakaDateKey(startedAt) === todayKey) {
      todayVisits += 1;
      todayDurationSum += dur;
      if (visitorKey) todayUniqueSet.add(visitorKey);
    }

    if (vType === 'patient') {
      patientVisits += 1;
      patientDurationSum += dur;
    } else {
      guestVisits += 1;
      guestDurationSum += dur;
    }

    const sEntry = sourceMap.get(source) || { source, visits: 0, totalDuration: 0 };
    sEntry.visits += 1;
    sEntry.totalDuration += dur;
    sourceMap.set(source, sEntry);

    const lEntry = locationMap.get(location) || { location, visits: 0, totalDuration: 0 };
    lEntry.visits += 1;
    lEntry.totalDuration += dur;
    locationMap.set(location, lEntry);
  }

  const totalVisits = safeVisits.length;
  const avgDurationSeconds = totalVisits > 0 ? Math.round(totalDurationSum / totalVisits) : 0;
  const todayAvgDurationSeconds = todayVisits > 0 ? Math.round(todayDurationSum / todayVisits) : 0;
  const patientAvgDurationSeconds = patientVisits > 0 ? Math.round(patientDurationSum / patientVisits) : 0;
  const guestAvgDurationSeconds = guestVisits > 0 ? Math.round(guestDurationSum / guestVisits) : 0;

  // Website bookings: exclude manual reception bookings if tagged, otherwise count online bookings
  const websiteAppointments = safeAppts.filter((a) => a.source !== 'admin_reception');
  const websiteAppointmentsToday = websiteAppointments.filter(
    (a) => getDhakaDateKey(a.createdAt || a.preferredDate) === todayKey
  ).length;
  const websiteAppointmentsPending = websiteAppointments.filter(
    (a) => a.status === 'Pending confirmation' || a.status === 'Change requested'
  ).length;
  const websiteAppointmentsConfirmed = websiteAppointments.filter(
    (a) => a.status === 'Confirmed'
  ).length;

  const bookingConversionRate =
    totalVisits > 0
      ? Math.min(100, Number(((websiteAppointments.length / totalVisits) * 100).toFixed(1)))
      : 0;

  const trafficSources = [...sourceMap.values()]
    .sort((a, b) => b.visits - a.visits)
    .slice(0, 6)
    .map((entry) => ({
      source: entry.source,
      visits: entry.visits,
      sharePct: totalVisits > 0 ? Math.round((entry.visits / totalVisits) * 100) : 0,
      avgDurationSeconds: entry.visits > 0 ? Math.round(entry.totalDuration / entry.visits) : 0,
    }));

  const topLocations = [...locationMap.values()]
    .sort((a, b) => b.visits - a.visits)
    .slice(0, 5)
    .map((entry) => ({
      location: entry.location,
      visits: entry.visits,
      sharePct: totalVisits > 0 ? Math.round((entry.visits / totalVisits) * 100) : 0,
      avgDurationSeconds: entry.visits > 0 ? Math.round(entry.totalDuration / entry.visits) : 0,
    }));

  const recentVisits = [...safeVisits]
    .sort((a, b) => String(b.started_at ?? b.startedAt ?? '').localeCompare(String(a.started_at ?? a.startedAt ?? '')))
    .slice(0, 10)
    .map((v) => ({
      id: v.id,
      visitorType: (v.visitor_type ?? v.visitorType) === 'patient' ? 'patient' : 'visitor',
      patientName: v.patient_name ?? v.patientName ?? null,
      sourceLabel: v.source_label ?? v.sourceLabel ?? 'Direct Visit',
      locationHint: v.location_hint ?? v.locationHint ?? 'Bangladesh',
      landingPath: v.landing_path ?? v.landingPath ?? '/',
      lastPath: v.last_path ?? v.lastPath ?? '/',
      pagesViewed: Number(v.pages_viewed ?? v.pagesViewed ?? 1),
      durationSeconds: clampDurationSeconds(v.duration_seconds ?? v.durationSeconds ?? 0),
      deviceType: v.device_type ?? v.deviceType ?? 'Desktop',
      bookedAppointment: Boolean(v.booked_appointment ?? v.bookedAppointment),
      startedAt: v.started_at ?? v.startedAt ?? '',
    }));

  return {
    todayDate: todayKey,
    todayVisitors: todayUniqueSet.size,
    todayVisits,
    totalUniqueVisitors: overallUniqueSet.size,
    totalVisits,
    maxDurationSeconds,
    avgDurationSeconds,
    todayAvgDurationSeconds,
    totalDurationSeconds: totalDurationSum,
    patientVisits,
    patientAvgDurationSeconds,
    guestVisits,
    guestAvgDurationSeconds,
    websiteAppointmentsTotal: websiteAppointments.length,
    websiteAppointmentsToday,
    websiteAppointmentsPending,
    websiteAppointmentsConfirmed,
    bookingConversionRate,
    trafficSources,
    topLocations,
    recentVisits,
  };
}
