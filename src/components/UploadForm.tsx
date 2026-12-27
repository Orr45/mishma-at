'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { input, primary } from './ui';

/** Phone photos are scaled down in the browser so they upload fast and save space. */
async function shrink(file: File): Promise<File> {
  if (!file.type.startsWith('image/') || file.size < 1_000_000) return file;
  try {
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, 2200 / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bmp.width * k);
    canvas.height = Math.round(bmp.height * k);
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', 0.85));
    return blob ? new File([blob], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' }) : file;
  } catch {
    return file;
  }
}

export default function UploadForm({ soldierId, soldiers }: { soldierId?: string; soldiers?: { id: string; full_name: string }[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function upload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const files = fd.getAll('file') as File[];
    const failed: string[] = [];
    setBusy(true);
    for (const original of files) {
      const body = new FormData();
      const file = await shrink(original);
      let problem = file.size > 4 * 1024 * 1024 ? 'הקובץ גדול מ-4MB' : '';
      if (!problem) {
        body.set('file', file);
        body.set('soldier_id', String(fd.get('soldier_id') ?? ''));
        try {
          const res = await fetch('/api/documents', { method: 'POST', body });
          if (!res.ok) problem = (await res.json().catch(() => null))?.error ?? 'ההעלאה נכשלה';
        } catch {
          problem = 'אין חיבור';
        }
      }
      if (problem) failed.push(`${original.name}: ${problem}`);
    }
    setBusy(false);
    setError(failed.join('\n'));
    form.reset();
    router.refresh();
  }

  return (
    <form onSubmit={upload} className="space-y-3">
      {soldiers ? (
        <select name="soldier_id" aria-label="של מי המסמך" className={input}>
          <option value="">מסמך כללי</option>
          {soldiers.map((s) => <option key={s.id} value={s.id}>{s.full_name}</option>)}
        </select>
      ) : <input type="hidden" name="soldier_id" value={soldierId} />}
      <input type="file" name="file" multiple required aria-label="בחירת קבצים"
        className={`${input} file:me-3 file:rounded-lg file:border-0 file:bg-card-hover file:px-3 file:py-1.5 file:text-foreground`} />
      <button disabled={busy} className={`${primary} w-full`}>{busy ? 'מעלה...' : 'העלאה'}</button>
      {error && <p role="alert" className="text-sm text-accent-red whitespace-pre-line">{error}</p>}
    </form>
  );
}
