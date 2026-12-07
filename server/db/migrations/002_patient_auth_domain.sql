-- Migration 002: Isolated Patient Authentication Domain (Separate from Staff/Admin Auth)
-- Patients register during appointment booking without OTP verification.

CREATE TABLE IF NOT EXISTS patients (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL UNIQUE,
  address TEXT NOT NULL DEFAULT '',
  age INTEGER DEFAULT NULL,
  gender TEXT NOT NULL DEFAULT 'Prefer not to say',
  password_hash TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'disabled')),
  last_login_at TEXT DEFAULT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS patient_sessions (
  id TEXT PRIMARY KEY,
  patient_id INTEGER NOT NULL,
  session_token_hash TEXT NOT NULL UNIQUE,
  ip_address TEXT DEFAULT NULL,
  user_agent TEXT DEFAULT NULL,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL,
  revoked_at TEXT DEFAULT NULL,
  FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_patients_phone ON patients(phone);
CREATE INDEX IF NOT EXISTS idx_patient_sessions_patient ON patient_sessions(patient_id);
CREATE INDEX IF NOT EXISTS idx_patient_sessions_expires ON patient_sessions(expires_at);
