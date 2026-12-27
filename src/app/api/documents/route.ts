import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { isSignedIn } from '@/lib/auth';
import { query } from '@/lib/db';

const MAX = 4 * 1024 * 1024; // Vercel rejects request bodies above 4.5MB

export async function POST(request: Request) {
  if (!(await isSignedIn())) return NextResponse.json({ error: 'צריך להתחבר מחדש' }, { status: 401 });
  const fd = await request.formData();
  const file = fd.get('file');
  if (!(file instanceof File) || !file.size) return NextResponse.json({ error: 'לא נבחר קובץ' }, { status: 400 });
  if (file.size > MAX) return NextResponse.json({ error: 'הקובץ גדול מ-4MB' }, { status: 413 });
  const data = Buffer.from(await file.arrayBuffer()).toString('base64');
  await query(
    `INSERT INTO documents (soldier_id, name, mime, size, data) VALUES ($1, $2, $3, $4, decode($5, 'base64'))`,
    [String(fd.get('soldier_id') || '') || null, file.name.slice(0, 200), file.type || 'application/octet-stream', file.size, data]
  );
  revalidatePath('/', 'layout');
  return NextResponse.json({ ok: true });
}
