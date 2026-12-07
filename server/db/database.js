import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { SYSTEM_PERMISSIONS, SYSTEM_ROLES } from '../utils/rbacDefinitions.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MIGRATIONS_DIR = path.join(__dirname, 'migrations');
const DEFAULT_DB_PATH = process.env.ADMIN_DB_PATH || path.join(__dirname, 'hospital.sqlite');

let sharedDbInstance = null;

function ensureMigrationTable(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      applied_at TEXT NOT NULL
    );
  `);
}

export function runMigrations(db) {
  ensureMigrationTable(db);
  const files = fs
    .readdirSync(MIGRATIONS_DIR)
    .filter((file) => file.endsWith('.sql'))
    .sort();

  const existingStmt = db.prepare('SELECT version FROM schema_migrations WHERE version = ?');
  const insertMigration = db.prepare(
    'INSERT INTO schema_migrations (version, name, applied_at) VALUES (?, ?, ?)'
  );

  const applied = [];
  for (const file of files) {
    const version = file.split('_')[0];
    const already = existingStmt.get(version);
    if (already) continue;

    const sql = fs.readFileSync(path.join(MIGRATIONS_DIR, file), 'utf8');
    db.exec('BEGIN');
    try {
      db.exec(sql);
      insertMigration.run(version, file, new Date().toISOString());
      db.exec('COMMIT');
      applied.push(file);
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  }
  return applied;
}

export function seedRbacSystem(db) {
  const now = new Date().toISOString();

  const upsertPerm = db.prepare(`
    INSERT INTO permissions (permission_key, module, description)
    VALUES (?, ?, ?)
    ON CONFLICT(permission_key) DO UPDATE SET
      module = excluded.module,
      description = excluded.description
  `);

  const upsertRole = db.prepare(`
    INSERT INTO roles (slug, name, description, is_system_role, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(slug) DO UPDATE SET
      name = excluded.name,
      description = excluded.description,
      is_system_role = excluded.is_system_role,
      updated_at = excluded.updated_at
  `);

  const selectRoleBySlug = db.prepare('SELECT id FROM roles WHERE slug = ?');
  const selectPermByKey = db.prepare('SELECT id FROM permissions WHERE permission_key = ?');
  const countRolePerms = db.prepare('SELECT COUNT(*) AS cnt FROM role_permissions WHERE role_id = ?');
  const insertRolePerm = db.prepare(`
    INSERT OR IGNORE INTO role_permissions (role_id, permission_id)
    VALUES (?, ?)
  `);

  db.exec('BEGIN');
  try {
    for (const perm of SYSTEM_PERMISSIONS) {
      upsertPerm.run(perm.key, perm.module, perm.description);
    }

    for (const role of SYSTEM_ROLES) {
      upsertRole.run(role.slug, role.name, role.description, role.isSystemRole ? 1 : 0, now, now);
      const roleRow = selectRoleBySlug.get(role.slug);
      if (!roleRow) continue;

      // Always keep super_admin synced with all system permissions; for other roles seed defaults on initial setup
      const existingCount = Number(countRolePerms.get(roleRow.id)?.cnt || 0);
      if (role.slug === 'super_admin' || existingCount === 0) {
        for (const permKey of role.permissions) {
          const permRow = selectPermByKey.get(permKey);
          if (permRow) {
            insertRolePerm.run(roleRow.id, permRow.id);
          }
        }
      }
    }
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

export function createDatabase(dbPath = DEFAULT_DB_PATH) {
  if (dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }
  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA foreign_keys = ON;');
  if (dbPath !== ':memory:') {
    db.exec('PRAGMA journal_mode = WAL;');
  }
  db.exec('PRAGMA busy_timeout = 5000;');
  runMigrations(db);
  seedRbacSystem(db);
  return db;
}

export function getDb() {
  if (!sharedDbInstance) {
    sharedDbInstance = createDatabase(DEFAULT_DB_PATH);
  }
  return sharedDbInstance;
}

export function setDbForTesting(db) {
  sharedDbInstance = db;
}
