-- Migration 003: Website Visitor Analytics & Session Duration Tracking
-- Tracks real public website visits, traffic origins, duration spent, and online booking conversion.
-- Admin portal routes (/admin/*) are strictly excluded at ingestion time.

CREATE TABLE IF NOT EXISTS website_visits (
  id TEXT PRIMARY KEY,
  visitor_key TEXT NOT NULL,
  visitor_type TEXT NOT NULL DEFAULT 'visitor',
  patient_name TEXT,
  source_label TEXT NOT NULL DEFAULT 'Direct Visit',
  referrer_host TEXT NOT NULL DEFAULT '',
  location_hint TEXT NOT NULL DEFAULT 'Bangladesh',
  landing_path TEXT NOT NULL DEFAULT '/',
  last_path TEXT NOT NULL DEFAULT '/',
  pages_viewed INTEGER NOT NULL DEFAULT 1,
  duration_seconds INTEGER NOT NULL DEFAULT 0,
  device_type TEXT NOT NULL DEFAULT 'Desktop',
  booked_appointment INTEGER NOT NULL DEFAULT 0,
  started_at TEXT NOT NULL,
  last_seen_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_website_visits_started_at
  ON website_visits(started_at DESC);

CREATE INDEX IF NOT EXISTS idx_website_visits_visitor_key
  ON website_visits(visitor_key);

CREATE INDEX IF NOT EXISTS idx_website_visits_visitor_type
  ON website_visits(visitor_type);
