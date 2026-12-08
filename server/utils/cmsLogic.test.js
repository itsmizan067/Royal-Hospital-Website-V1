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
  sanitizeExternalHttpsUrl,
  sanitizeImageUrl,
  sortGalleryItems,
  sortOrderedItems,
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

test('sanitizeExternalHttpsUrl allows only https URLs and rejects javascript/http/data schemes', () => {
  const fb = 'https://www.google.com/maps/';
  assert.equal(
    sanitizeExternalHttpsUrl('https://maps.google.com/?q=Taherpur', fb),
    'https://maps.google.com/?q=Taherpur'
  );
  assert.equal(sanitizeExternalHttpsUrl('javascript:alert(1)', fb), fb);
  assert.equal(sanitizeExternalHttpsUrl('http://insecure.example.com', fb), fb);
  assert.equal(sanitizeExternalHttpsUrl('data:text/html,<script>alert(1)</script>', fb), fb);
  assert.equal(sanitizeExternalHttpsUrl('not-a-url', fb), fb);
});

test('sortOrderedItems sorts by numeric displayOrder and preserves relative order for unordered items', () => {
  const input = [
    { id: 'c', displayOrder: 3 },
    { id: 'u1' },
    { id: 'a', displayOrder: 1 },
    { id: 'u2' },
    { id: 'b', displayOrder: 2 },
  ];
  assert.deepEqual(
    sortOrderedItems(input).map((item) => item.id),
    ['a', 'b', 'c', 'u1', 'u2']
  );
});

test('normalizeServiceItem persists displayOrder and optional Bangla overrides', () => {
  const service = normalizeServiceItem(
    {
      name: '4D Ultrasound',
      nameBn: '৪ডি আল্ট্রাসাউন্ড',
      category: 'Diagnostics',
      categoryBn: 'রোগ নির্ণয় সেবা',
      summary: 'High-resolution scans.',
      summaryBn: 'আধুনিক আল্ট্রাসাউন্ড স্ক্যান।',
      displayOrder: 2,
    },
    'service',
    { slug: '4d-ultrasound', image: '/assets/gallery/ultrasound-chamber.jpg' }
  );
  assert.equal(service.displayOrder, 2);
  assert.equal(service.nameBn, '৪ডি আল্ট্রাসাউন্ড');
  assert.equal(service.categoryBn, 'রোগ নির্ণয় সেবা');
  assert.equal(service.summaryBn, 'আধুনিক আল্ট্রাসাউন্ড স্ক্যান।');
});

test('mergeSiteContent validates Managing Director, licenses variant, coordinates, and HTTPS links', () => {
  const merged = mergeSiteContent(DEFAULT_SITE_CONTENT, {
    header: {
      utilityNotice: '24/7 Emergency Open',
      utilityNoticeBn: '২৪ ঘণ্টা জরুরি বিভাগ খোলা',
    },
    home: {
      locationBand: {
        hospitalName: 'Royal Hospital Taherpur',
        googleMapsUrl: 'javascript:alert(1)',
        latitude: 24.541,
        longitude: 999,
      },
    },
    aboutPage: {
      managingDirector: {
        portraitImage: '/uploads/md-new.jpg',
        headline: 'Our Promise to Patients',
        headlineBn: 'রোগীদের প্রতি আমাদের অঙ্গীকার',
        licenses: [
          {
            id: 'hospital',
            variant: 'invalid-style',
            label: 'Hospital License',
            labelBn: 'হাসপাতাল লাইসেন্স',
            number: 'HSM999',
            badge: 'DGHS Verified',
            badgeBn: 'ডিজিএইচএস অনুমোদিত',
          },
          {
            id: 'baera',
            variant: 'berry',
            label: 'BAERA License',
            labelBn: 'বায়েরা লাইসেন্স',
            number: '8888',
            badge: 'BAERA Approved',
            badgeBn: 'বায়েরা অনুমোদিত',
          },
        ],
      },
    },
    footer: {
      facebookUrl: 'https://www.facebook.com/royalhospitaltaherpur',
    },
  });

  assert.equal(merged.header.utilityNotice, '24/7 Emergency Open');
  assert.equal(merged.header.utilityNoticeBn, '২৪ ঘণ্টা জরুরি বিভাগ খোলা');
  assert.equal(merged.home.locationBand.hospitalName, 'Royal Hospital Taherpur');
  assert.equal(
    merged.home.locationBand.googleMapsUrl,
    DEFAULT_SITE_CONTENT.home.locationBand.googleMapsUrl
  );
  assert.equal(merged.home.locationBand.latitude, 24.541);
  assert.equal(
    merged.home.locationBand.longitude,
    DEFAULT_SITE_CONTENT.home.locationBand.longitude
  );
  assert.equal(merged.aboutPage.managingDirector.portraitImage, '/uploads/md-new.jpg');
  assert.equal(merged.aboutPage.managingDirector.headlineBn, 'রোগীদের প্রতি আমাদের অঙ্গীকার');
  assert.equal(merged.aboutPage.managingDirector.licenses[0].variant, 'cerulean');
  assert.equal(merged.aboutPage.managingDirector.licenses[1].variant, 'berry');
  assert.equal(merged.footer.facebookUrl, 'https://www.facebook.com/royalhospitaltaherpur');
});


