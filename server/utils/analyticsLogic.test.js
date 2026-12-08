import test from 'node:test';
import assert from 'node:assert/strict';
import {
  aggregateVisitAnalytics,
  clampDurationSeconds,
  clampPagesViewed,
  classifyTrafficSource,
  detectDeviceType,
  formatLocationHint,
  getDhakaDateKey,
  sanitizePagePath,
} from './analyticsLogic.js';

test('sanitizePagePath excludes admin paths and strips query strings', () => {
  assert.equal(sanitizePagePath('/admin'), null);
  assert.equal(sanitizePagePath('/admin/dashboard'), null);
  assert.equal(sanitizePagePath('/doctors?specialty=ENT#list'), '/doctors');
  assert.equal(sanitizePagePath('invalid'), '/');
  assert.equal(sanitizePagePath('//services///ultrasound'), '/services/ultrasound');
});

test('clampDurationSeconds and clampPagesViewed enforce safe bounds', () => {
  assert.equal(clampDurationSeconds(-5), 0);
  assert.equal(clampDurationSeconds(125.6), 126);
  assert.equal(clampDurationSeconds(999999), 14400);
  assert.equal(clampDurationSeconds('bad'), 0);

  assert.equal(clampPagesViewed(0), 1);
  assert.equal(clampPagesViewed(12), 12);
  assert.equal(clampPagesViewed(500), 200);
});

test('detectDeviceType classifies Mobile, Tablet, and Desktop', () => {
  assert.equal(detectDeviceType('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Mobile'), 'Mobile');
  assert.equal(detectDeviceType('Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X)'), 'Tablet');
  assert.equal(detectDeviceType('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0'), 'Desktop');
});

test('classifyTrafficSource resolves UTM, known referrers, custom hosts, and own host', () => {
  assert.deepEqual(classifyTrafficSource('', 'facebook', 'royalhospital.com'), {
    sourceLabel: 'Facebook',
    referrerHost: 'facebook.com',
  });
  assert.deepEqual(classifyTrafficSource('https://www.google.com/search?q=royal', '', 'royalhospital.com'), {
    sourceLabel: 'Google Search',
    referrerHost: 'google.com',
  });
  assert.deepEqual(classifyTrafficSource('https://royalhospital.com/doctors', '', 'royalhospital.com'), {
    sourceLabel: 'Direct Visit',
    referrerHost: '',
  });
  assert.deepEqual(classifyTrafficSource('https://news.example.org/post', '', 'royalhospital.com'), {
    sourceLabel: 'news.example.org',
    referrerHost: 'news.example.org',
  });
  assert.deepEqual(classifyTrafficSource('javascript:alert(1)', '', 'royalhospital.com'), {
    sourceLabel: 'Direct Visit',
    referrerHost: '',
  });
});

test('formatLocationHint uses cloud geo headers or timezone fallback', () => {
  assert.equal(
    formatLocationHint({ 'cf-ipcity': 'Rajshahi', 'cf-ipcountry': 'BD' }, 'Asia/Dhaka'),
    'Rajshahi, Bangladesh'
  );
  assert.equal(formatLocationHint({}, 'Asia/Dhaka'), 'Bangladesh (Dhaka Time)');
  assert.equal(formatLocationHint({}, 'Europe/Berlin'), 'Berlin (Europe)');
  assert.equal(formatLocationHint({}, ''), 'Bangladesh (Local)');
});

test('aggregateVisitAnalytics computes today visitors, max/avg duration, patient split, sources, and bookings', () => {
  const now = new Date('2026-12-08T10:00:00.000Z'); // 2026-12-08 16:00 Dhaka
  assert.equal(getDhakaDateKey(now), '2026-12-08');

  const visits = [
    {
      id: 'v1',
      visitor_key: 'u-1',
      visitor_type: 'patient',
      patient_name: 'Rahim Uddin',
      source_label: 'Facebook',
      location_hint: 'Rajshahi, Bangladesh',
      landing_path: '/',
      last_path: '/appointments',
      pages_viewed: 4,
      duration_seconds: 300,
      device_type: 'Mobile',
      booked_appointment: 1,
      started_at: '2026-12-08T06:00:00.000Z',
    },
    {
      id: 'v2',
      visitor_key: 'u-1',
      visitor_type: 'patient',
      patient_name: 'Rahim Uddin',
      source_label: 'Direct Visit',
      location_hint: 'Rajshahi, Bangladesh',
      landing_path: '/doctors',
      last_path: '/doctors',
      pages_viewed: 2,
      duration_seconds: 120,
      device_type: 'Mobile',
      booked_appointment: 0,
      started_at: '2026-12-08T08:00:00.000Z',
    },
    {
      id: 'v3',
      visitor_key: 'u-2',
      visitor_type: 'visitor',
      patient_name: null,
      source_label: 'Google Search',
      location_hint: 'Bangladesh (Dhaka Time)',
      landing_path: '/',
      last_path: '/services',
      pages_viewed: 3,
      duration_seconds: 90,
      device_type: 'Desktop',
      booked_appointment: 0,
      started_at: '2026-12-08T09:00:00.000Z',
    },
    {
      id: 'v4',
      visitor_key: 'u-3',
      visitor_type: 'visitor',
      patient_name: null,
      source_label: 'Facebook',
      location_hint: 'Bangladesh (Dhaka Time)',
      landing_path: '/',
      last_path: '/',
      pages_viewed: 1,
      duration_seconds: 30,
      device_type: 'Desktop',
      booked_appointment: 0,
      started_at: '2026-12-06T09:00:00.000Z',
    },
  ];

  const appointments = [
    {
      reference: 'RYL-1001',
      status: 'Pending confirmation',
      createdAt: '2026-12-08T06:05:00.000Z',
    },
    {
      reference: 'RYL-1002',
      status: 'Confirmed',
      createdAt: '2026-12-07T06:05:00.000Z',
    },
    {
      reference: 'RYL-1003',
      status: 'Confirmed',
      source: 'admin_reception',
      createdAt: '2026-12-08T07:00:00.000Z',
    },
  ];

  const summary = aggregateVisitAnalytics(visits, appointments, { now });

  assert.equal(summary.todayVisitors, 2); // u-1 and u-2 today
  assert.equal(summary.todayVisits, 3);
  assert.equal(summary.totalUniqueVisitors, 3);
  assert.equal(summary.totalVisits, 4);
  assert.equal(summary.maxDurationSeconds, 300);
  assert.equal(summary.avgDurationSeconds, 135); // (300+120+90+30)/4
  assert.equal(summary.totalDurationSeconds, 540);
  assert.equal(summary.patientVisits, 2);
  assert.equal(summary.patientAvgDurationSeconds, 210); // (300+120)/2
  assert.equal(summary.guestVisits, 2);
  assert.equal(summary.guestAvgDurationSeconds, 60); // (90+30)/2
  assert.equal(summary.websiteAppointmentsTotal, 2);
  assert.equal(summary.websiteAppointmentsToday, 1);
  assert.equal(summary.websiteAppointmentsPending, 1);
  assert.equal(summary.websiteAppointmentsConfirmed, 1);
  assert.equal(summary.bookingConversionRate, 50);
  assert.equal(summary.trafficSources[0].source, 'Facebook');
  assert.equal(summary.trafficSources[0].visits, 2);
  assert.equal(summary.topLocations.length, 2);
  assert.equal(summary.recentVisits[0].id, 'v3');
});
