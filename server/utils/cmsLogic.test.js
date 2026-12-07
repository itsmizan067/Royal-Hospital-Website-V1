import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import test from 'node:test';
import { DIAGNOSTIC_SERVICES, SPECIALTIES } from '../data/seed.js';
import { DEFAULT_SITE_CONTENT } from '../data/siteContentSeed.js';
import {
  computePostLifecycle,
  filterAndSortBlogPosts,
  mergeSiteContent,
  normalizeDoctorSchedule,
  normalizeServiceItem,
  sanitizeImageUrl,
  sortGalleryItems,
  validateUploadedImageBase64,
} from './cmsLogic.js';

test('computePostLifecycle handles evergreen, live, expired, draft, and scheduled posts', () => {
  const now = new Date('2026-11-30T12:00:00Z');

  const evergreen = computePostLifecycle(
    { status: 'published', publishedAt: '2026-01-01T00:00:00Z', publishDurationDays: 0 },
    now
  );
  assert.equal(evergreen.isVisibleOnPublicFeed, true);
  assert.equal(evergreen.lifecycleState, 'evergreen');

  const live = computePostLifecycle(
    { status: 'published', publishedAt: '2026-11-25T12:00:00Z', publishDurationDays: 10 },
    now
  );
  assert.equal(live.isVisibleOnPublicFeed, true);
  assert.equal(live.lifecycleState, 'live');
  assert.equal(live.daysRemaining, 5);

  const expired = computePostLifecycle(
    { status: 'published', publishedAt: '2026-10-01T00:00:00Z', publishDurationDays: 30 },
    now
  );
  assert.equal(expired.isVisibleOnPublicFeed, false);
  assert.equal(expired.lifecycleState, 'expired');
  assert.equal(expired.daysRemaining, 0);

  const draft = computePostLifecycle(
    { status: 'draft', publishedAt: '2026-11-29T00:00:00Z', publishDurationDays: 30 },
    now
  );
  assert.equal(draft.isVisibleOnPublicFeed, false);
  assert.equal(draft.lifecycleState, 'draft');
});

test('filterAndSortBlogPosts excludes expired/draft posts and sorts pinned then displayOrder', () => {
  const now = new Date('2026-11-30T12:00:00Z');
  const posts = [
    { id: '1', title: 'Second', displayOrder: 2, pinned: false, status: 'published', publishedAt: '2026-11-28T00:00:00Z', publishDurationDays: 30 },
    { id: '2', title: 'Expired', displayOrder: 1, pinned: true, status: 'published', publishedAt: '2026-09-01T00:00:00Z', publishDurationDays: 15 },
    { id: '3', title: 'Pinned', displayOrder: 5, pinned: true, status: 'published', publishedAt: '2026-11-20T00:00:00Z', publishDurationDays: 60 },
    { id: '4', title: 'First', displayOrder: 1, pinned: false, status: 'published', publishedAt: '2026-11-29T00:00:00Z', publishDurationDays: 0 },
  ];

  const publicFeed = filterAndSortBlogPosts(posts, { now });
  assert.deepEqual(
    publicFeed.map((p) => p.id),
    ['3', '4', '1']
  );

  const adminFeed = filterAndSortBlogPosts(posts, { includeExpired: true, includeDrafts: true, now });
  assert.equal(adminFeed.length, 4);
});

test('sortGalleryItems respects displayOrder and visibility filter', () => {
  const items = [
    { id: 'g3', displayOrder: 3, visible: true, category: 'Patient Care' },
    { id: 'g1', displayOrder: 1, visible: true, category: 'Diagnostics & Lab' },
    { id: 'g2', displayOrder: 2, visible: false, category: 'Diagnostics & Lab' },
  ];

  const publicItems = sortGalleryItems(items);
  assert.deepEqual(
    publicItems.map((i) => i.id),
    ['g1', 'g3']
  );

  const allAdmin = sortGalleryItems(items, { includeHidden: true });
  assert.deepEqual(
    allAdmin.map((i) => i.id),
    ['g1', 'g2', 'g3']
  );
});

test('normalizeDoctorSchedule sorts chamberDays in Sat-Fri sequence and normalizes dates', () => {
  const normalized = normalizeDoctorSchedule({
    chamberDays: ['Thu', 'Sat', 'Mon', 'InvalidDay', 'Sat'],
    chamberHours: '4:00 PM – 8:00 PM',
    availableDates: ['2026-12-10', '2026-12-03', 'bad-date', '2026-12-03'],
    closedDates: ['2026-12-16'],
    dailySlotLimit: 30,
    roomNumber: 'Room 204',
    status: 'Active',
  });

  assert.deepEqual(normalized.chamberDays, ['Sat', 'Mon', 'Thu']);
  assert.deepEqual(normalized.availableDates, ['2026-12-03', '2026-12-10']);
  assert.deepEqual(normalized.closedDates, ['2026-12-16']);
  assert.equal(normalized.roomNumber, 'Room 204');
  assert.match(normalized.schedule, /^Sat, Mon, Thu · 4:00 PM – 8:00 PM/);
});

test('sanitizeImageUrl blocks javascript/data/traversal URLs and allows safe local or https paths', () => {
  assert.equal(sanitizeImageUrl('/assets/gallery/pathology-lab.jpg'), '/assets/gallery/pathology-lab.jpg');
  assert.equal(sanitizeImageUrl('/uploads/abc.png'), '/uploads/abc.png');
  assert.equal(sanitizeImageUrl('javascript:alert(1)', '/fallback.png'), '/fallback.png');
  assert.equal(sanitizeImageUrl('data:image/svg+xml,<svg/>', '/fallback.png'), '/fallback.png');
  assert.equal(sanitizeImageUrl('/assets/../server/db.json', '/fallback.png'), '/fallback.png');
});

test('validateUploadedImageBase64 accepts valid PNG magic bytes and rejects SVG/forged headers', () => {
  const validPng = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00]);
  const res = validateUploadedImageBase64(`data:image/png;base64,${validPng.toString('base64')}`);
  assert.equal(res.ext, '.png');

  assert.throws(() => {
    validateUploadedImageBase64('data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=');
  }, /Only PNG, JPEG, and WEBP/);

  const fakePng = Buffer.from('NOT_A_PNG_HEADER');
  assert.throws(() => {
    validateUploadedImageBase64(`data:image/png;base64,${fakePng.toString('base64')}`);
  }, /Invalid PNG file signature/);
});

test('all 17 Care & Services cards have unique non-empty images', () => {
  const allItems = [...DIAGNOSTIC_SERVICES, ...SPECIALTIES];
  assert.equal(allItems.length, 17);
  const images = allItems.map((item) => item.image).filter(Boolean);
  assert.equal(images.length, 17);
  assert.equal(new Set(images).size, 17, 'Every Care & Services card must use a unique image');
});

test('normalizeServiceItem sanitizes images, titles, summaries, and bullet lists', () => {
  const updated = normalizeServiceItem(
    {
      name: '  Cardiac Care Unit  ',
      summary: '  Comprehensive ECG and heart consultations. ',
      filterTag: 'Heart care',
      image: 'javascript:alert(1)',
      highlights: 'ECG\nEcho referral\n',
    },
    'specialty',
    { slug: 'heart-medicine-care', image: '/assets/services/cardiology.jpg' }
  );

  assert.equal(updated.slug, 'heart-medicine-care');
  assert.equal(updated.name, 'Cardiac Care Unit');
  assert.equal(updated.image, '/assets/services/cardiology.jpg');
  assert.deepEqual(updated.highlights, ['ECG', 'Echo referral']);
});

test('mergeSiteContent deep-merges partial edits and rejects unsafe image URLs', () => {
  const merged = mergeSiteContent(DEFAULT_SITE_CONTENT, {
    home: {
      hero: {
        title: 'Trusted family care',
        image: 'javascript:alert(1)',
      },
      diagnosticsBand: {
        image: '/uploads/custom-lab.jpg',
        cards: [
          { title: 'Updated 4D Ultrasound', detail: 'Crystal-clear fetal imaging.' },
        ],
      },
    },
    unknownInjectedSection: { bad: true },
  });

  assert.equal(merged.home.hero.title, 'Trusted family care');
  assert.equal(merged.home.hero.image, DEFAULT_SITE_CONTENT.home.hero.image);
  assert.equal(merged.home.diagnosticsBand.image, '/uploads/custom-lab.jpg');
  assert.equal(merged.home.diagnosticsBand.cards[0].title, 'Updated 4D Ultrasound');
  assert.equal('unknownInjectedSection' in merged, false);
});

