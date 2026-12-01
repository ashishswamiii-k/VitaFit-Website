import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { PrismaClient } from '@prisma/client';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const SERVER_DIR = path.resolve(__dirname, '..', '..');
export const ROOT_DIR = path.resolve(SERVER_DIR, '..');
export const DATABASE_FILE = path.join(ROOT_DIR, 'database', 'vitafit.db');
export const BACKUPS_DIR = path.join(ROOT_DIR, 'backups');
export const PRODUCT_IMAGES_DIR = path.join(ROOT_DIR, 'storage', 'product-images');
export const FEEDBACK_ATTACHMENTS_DIR = path.join(ROOT_DIR, 'storage', 'feedback-attachments');

for (const dir of [BACKUPS_DIR, PRODUCT_IMAGES_DIR, FEEDBACK_ATTACHMENTS_DIR]) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

// Ensure DATABASE_URL resolves cleanly even when server starts from server/ or root
if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL = `file:${DATABASE_FILE.replace(/\\/g, '/')}`;
}

export const prisma = new PrismaClient();
