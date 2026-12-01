import fs from 'node:fs';
import path from 'node:path';
import { BACKUPS_DIR, DATABASE_FILE, prisma } from '../utilities/prisma.js';

export const SCHEMA_VERSION = '3.0.0';

export interface BackupMetadata {
  fileName: string;
  schemaVersion: string;
  createdAt: string;
  sizeBytes: number;
  createdBy?: string;
}

export async function createDatabaseBackup(actorEmail: string): Promise<BackupMetadata> {
  if (!fs.existsSync(BACKUPS_DIR)) {
    fs.mkdirSync(BACKUPS_DIR, { recursive: true });
  }
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const fileName = `vitafit-backup-${stamp}.db`;
  const targetPath = path.join(BACKUPS_DIR, fileName);

  // Use SQLite VACUUM INTO for an atomic, transactionally consistent online backup
  const escapedTarget = targetPath.replace(/'/g, "''");
  try {
    await prisma.$executeRawUnsafe(`VACUUM INTO '${escapedTarget}';`);
  } catch {
    if (!fs.existsSync(DATABASE_FILE)) {
      throw new Error('SQLite database file not found.');
    }
    fs.copyFileSync(DATABASE_FILE, targetPath);
  }

  const sizeBytes = fs.statSync(targetPath).size;
  const meta: BackupMetadata = {
    fileName,
    schemaVersion: SCHEMA_VERSION,
    createdAt: new Date().toISOString(),
    sizeBytes,
    createdBy: actorEmail,
  };

  fs.writeFileSync(
    path.join(BACKUPS_DIR, `${fileName.replace(/\.db$/, '')}.meta.json`),
    JSON.stringify(meta, null, 2)
  );
  return meta;
}

export function listDatabaseBackups(): BackupMetadata[] {
  if (!fs.existsSync(BACKUPS_DIR)) return [];
  const files = fs.readdirSync(BACKUPS_DIR).filter((f) => f.endsWith('.db'));
  return files
    .map((fileName) => {
      const metaPath = path.join(BACKUPS_DIR, `${fileName.replace(/\.db$/, '')}.meta.json`);
      if (fs.existsSync(metaPath)) {
        try {
          return JSON.parse(fs.readFileSync(metaPath, 'utf-8')) as BackupMetadata;
        } catch {
          // fallback below
        }
      }
      const stat = fs.statSync(path.join(BACKUPS_DIR, fileName));
      return {
        fileName,
        schemaVersion: SCHEMA_VERSION,
        createdAt: stat.mtime.toISOString(),
        sizeBytes: stat.size,
      };
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function restoreDatabaseBackup(fileName: string, actorEmail: string): Promise<{ safetySnapshot: string }> {
  // Prevent path traversal
  const cleanName = path.basename(fileName);
  if (!cleanName.endsWith('.db') || cleanName.includes('..')) {
    throw new Error('Invalid backup filename.');
  }
  const sourcePath = path.join(BACKUPS_DIR, cleanName);
  if (!fs.existsSync(sourcePath)) {
    throw new Error('Backup file does not exist.');
  }

  // Verify SQLite header magic bytes ("SQLite format 3\0")
  const header = Buffer.alloc(16);
  const fd = fs.openSync(sourcePath, 'r');
  fs.readSync(fd, header, 0, 16, 0);
  fs.closeSync(fd);
  if (header.toString('utf8', 0, 15) !== 'SQLite format 3') {
    throw new Error('Selected file is not a valid SQLite database.');
  }

  // Always save a pre-restore safety snapshot first
  const snapshot = await createDatabaseBackup(`pre-restore-${actorEmail}`);

  await prisma.$disconnect();
  fs.copyFileSync(sourcePath, DATABASE_FILE);
  await prisma.$connect();

  return { safetySnapshot: snapshot.fileName };
}
