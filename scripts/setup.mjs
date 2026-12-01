import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

function ensureDir(relPath) {
  const full = path.join(rootDir, relPath);
  if (!fs.existsSync(full)) fs.mkdirSync(full, { recursive: true });
}

console.log('🌿 VitaFit 3.0 — Initializing local offline environment...');

// 1. Ensure required local directories exist
for (const dir of [
  'database',
  'backups',
  'storage/product-images',
  'storage/feedback-attachments',
]) {
  ensureDir(dir);
}

// 2. Ensure .env exists (copy from .env.example if missing)
const envPath = path.join(rootDir, '.env');
const envExamplePath = path.join(rootDir, '.env.example');
if (!fs.existsSync(envPath) && fs.existsSync(envExamplePath)) {
  fs.copyFileSync(envExamplePath, envPath);
  console.log('✓ Created .env from .env.example');
}

// 3. Generate Prisma Client & apply SQLite schema/migrations
console.log('⏳ Generating Prisma Client & syncing SQLite database...');
execSync('npx prisma generate --schema=server/prisma/schema.prisma', {
  cwd: rootDir,
  stdio: 'inherit',
});

// Use migrate deploy if migrations exist, otherwise db push
const migrationsDir = path.join(rootDir, 'server/prisma/migrations');
const hasSqlMigration =
  fs.existsSync(migrationsDir) &&
  fs.readdirSync(migrationsDir).some((entry) =>
    fs.existsSync(path.join(migrationsDir, entry, 'migration.sql'))
  );

if (hasSqlMigration) {
  execSync('npx prisma migrate deploy --schema=server/prisma/schema.prisma', {
    cwd: rootDir,
    stdio: 'inherit',
  });
} else {
  execSync('npx prisma db push --schema=server/prisma/schema.prisma', {
    cwd: rootDir,
    stdio: 'inherit',
  });
}

// 4. Run local seed script
console.log('⏳ Seeding VitaFit products, ingredients, demo records & roles...');
execSync('npx tsx server/prisma/seed/seed.ts', {
  cwd: rootDir,
  stdio: 'inherit',
});

console.log('✅ VitaFit 3.0 setup complete! Run `npm run dev` to launch locally.');
