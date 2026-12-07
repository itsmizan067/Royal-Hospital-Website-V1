import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DIAGNOSTIC_SERVICES,
  DOCTORS,
  INITIAL_GALLERY,
  JOURNAL_ARTICLES,
  SPECIALTIES,
} from '../data/seed.js';
import { DEFAULT_SITE_CONTENT } from '../data/siteContentSeed.js';
import { mergeSiteContent } from '../utils/cmsLogic.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, 'db.json');

function createDefaultDb() {
  return {
    appointments: [],
    inquiries: [],
    adminAuth: null,
    doctors: DOCTORS.map((d) => ({ ...d })),
    gallery: INITIAL_GALLERY.map((g) => ({ ...g })),
    blogPosts: JOURNAL_ARTICLES.map((p) => ({ ...p })),
    services: DIAGNOSTIC_SERVICES.map((s) => ({ ...s, details: [...(s.details || [])] })),
    specialties: SPECIALTIES.map((s) => ({ ...s, highlights: [...(s.highlights || [])] })),
    siteContent: structuredClone(DEFAULT_SITE_CONTENT),
  };
}

async function ensureDb() {
  try {
    await fs.access(DB_PATH);
  } catch {
    await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
    await fs.writeFile(DB_PATH, JSON.stringify(createDefaultDb(), null, 2), 'utf8');
  }
}

export async function readDb() {
  await ensureDb();
  const raw = await fs.readFile(DB_PATH, 'utf8');
  const parsed = JSON.parse(raw);

  // Backfill newly introduced CMS collections cleanly on existing db.json files
  let mutated = false;
  if (!Array.isArray(parsed.appointments)) {
    parsed.appointments = [];
    mutated = true;
  }
  if (!Array.isArray(parsed.inquiries)) {
    parsed.inquiries = [];
    mutated = true;
  }
  if (!('adminAuth' in parsed)) {
    parsed.adminAuth = null;
    mutated = true;
  }
  if (!Array.isArray(parsed.doctors) || parsed.doctors.length === 0) {
    parsed.doctors = DOCTORS.map((d) => ({ ...d }));
    mutated = true;
  }
  if (!Array.isArray(parsed.gallery) || parsed.gallery.length === 0) {
    parsed.gallery = INITIAL_GALLERY.map((g) => ({ ...g }));
    mutated = true;
  }
  if (!Array.isArray(parsed.blogPosts) || parsed.blogPosts.length === 0) {
    parsed.blogPosts = JOURNAL_ARTICLES.map((p) => ({ ...p }));
    mutated = true;
  }
  if (!Array.isArray(parsed.services) || parsed.services.length === 0) {
    parsed.services = DIAGNOSTIC_SERVICES.map((s) => ({ ...s, details: [...(s.details || [])] }));
    mutated = true;
  }
  if (!Array.isArray(parsed.specialties) || parsed.specialties.length === 0) {
    parsed.specialties = SPECIALTIES.map((s) => ({ ...s, highlights: [...(s.highlights || [])] }));
    mutated = true;
  }
  if (!parsed.siteContent || typeof parsed.siteContent !== 'object') {
    parsed.siteContent = structuredClone(DEFAULT_SITE_CONTENT);
    mutated = true;
  } else {
    parsed.siteContent = mergeSiteContent(DEFAULT_SITE_CONTENT, parsed.siteContent);
  }

  if (mutated) {
    await fs.writeFile(DB_PATH, JSON.stringify(parsed, null, 2), 'utf8');
  }

  return parsed;
}

export async function writeDb(data) {
  await ensureDb();
  await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
}

export function generateReference(prefix = 'RYL') {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-2026-${num}`;
}
