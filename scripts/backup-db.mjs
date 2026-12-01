import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const dbFile = path.join(rootDir, 'database', 'vitafit.db');
const backupsDir = path.join(rootDir, 'backups');

if (!fs.existsSync(dbFile)) {
  console.error('❌ Database file not found at database/vitafit.db. Run `npm run setup` first.');
  process.exit(1);
}

if (!fs.existsSync(backupsDir)) {
  fs.mkdirSync(backupsDir, { recursive: true });
}

const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const targetFile = path.join(backupsDir, `vitafit-backup-${stamp}.db`);
fs.copyFileSync(dbFile, targetFile);

const metaFile = path.join(backupsDir, `vitafit-backup-${stamp}.meta.json`);
fs.writeFileSync(
  metaFile,
  JSON.stringify(
    {
      schemaVersion: '3.0.0',
      createdAt: new Date().toISOString(),
      source: 'database/vitafit.db',
      backupFile: path.basename(targetFile),
      sizeBytes: fs.statSync(targetFile).size,
    },
    null,
    2
  )
);

console.log(`✅ Created local SQLite backup: backups/${path.basename(targetFile)}`);
