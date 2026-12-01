export function sanitizePlainText(value: string): string {
  return value.replace(/[<>]/g, '').trim();
}

export function safeFileName(originalName: string): string {
  const ext = originalName.includes('.') ? originalName.slice(originalName.lastIndexOf('.')).toLowerCase() : '.bin';
  const safeExt = /^\.[a-z0-9]{1,5}$/.test(ext) ? ext : '.bin';
  const base = originalName
    .replace(/\.[^/.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, '-')
    .slice(0, 40) || 'upload';
  return `${Date.now()}-${base}-${Math.random().toString(36).slice(2, 8)}${safeExt}`;
}
