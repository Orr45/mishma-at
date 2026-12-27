'use server';

import { revalidatePath } from 'next/cache';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { requireAuth } from '@/lib/auth';
import { days, isDate } from '@/lib/dates';
import { query } from '@/lib/db';
import { TALK, type Talk } from '@/lib/talk';
import { checkPassword, COOKIE, createToken, isConfigured, MIN_PASSWORD, SESSION_DAYS } from '@/lib/session';

export type Result = { error?: string; message?: string };

const text = (fd: FormData, name: string) => String(fd.get(name) ?? '').trim();
const clean = (name: string) => name.replace(/\s+/g, ' ').trim().slice(0, 120);
const isDuplicate = (e: unknown) => (e as { code?: string })?.code === '23505';

function done(message?: string): Result {
  revalidatePath('/', 'layout');
  return { message };
}

function badRange(start: string, end: string) {
  if (!isDate(start) || !isDate(end)) return 'צריך למלא תאריך התחלה ותאריך סיום';
  if (end < start) return 'תאריך הסיום מוקדם מתאריך ההתחלה';
  if (Date.parse(end) - Date.parse(start) > 366 * 86_400_000 || days(start, end).length > 366) return 'הטווח ארוך משנה, כדאי לבדוק את השנה';
  return null;
}

// ---------- Sign in ----------
export async function login(fd: FormData): Promise<Result> {
  if (!isConfigured()) return { error: `לא הוגדרה סיסמה בשרת (APP_PASSWORD, לפחות ${MIN_PASSWORD} תווים)` };
  const ip = (await headers()).get('x-forwarded-for')?.split(',')[0].trim() || 'local';
  await query(`DELETE FROM login_attempts WHERE at < now() - interval '15 minutes'`);
  const [{ n }] = await query<{ n: number }>('SELECT count(*)::int AS n FROM login_attempts WHERE ip = $1', [ip]);
  if (n >= 8) return { error: 'יותר מדי ניסיונות. אפשר לנסות שוב בעוד 15 דקות' };
  if (!checkPassword(String(fd.get('password') ?? ''))) {
    await query('INSERT INTO login_attempts (ip) VALUES ($1)', [ip]);
    return { error: 'סיסמה שגויה' };
  }
  await query('DELETE FROM login_attempts WHERE ip = $1', [ip]);
  (await cookies()).set(COOKIE, createToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_DAYS * 86_400,
  });
  redirect('/');
}

export async function logout() {
  (await cookies()).delete(COOKIE);
  redirect('/login');
}

// ---------- Soldiers ----------
export async function addSoldiers(fd: FormData): Promise<Result> {
  await requireAuth();
  // One name per line; list numbering and bullets from WhatsApp/Excel are dropped.
  const names = [...new Set(
    text(fd, 'names').split(/\r?\n/).map((l) => clean(l.replace(/^[\s\-*•]*(\d+[.)\-:]?\s+|\d+[.)])?/, ''))).filter(Boolean)
  )];
  if (!names.length) return { error: 'צריך לכתוב לפחות שם אחד' };
  const added = await query('INSERT INTO soldiers (full_name, pending) SELECT unnest($1::text[]), $2::boolean ON CONFLICT DO NOTHING RETURNING id', [names, text(fd, 'pending') === '1']);
  const skipped = names.length - added.length;
  return done(`נוספו ${added.length}` + (skipped ? `, ${skipped} כבר היו ברשימה` : ''));
}

export async function updateSoldier(fd: FormData): Promise<Result> {
  await requireAuth();
  const name = clean(text(fd, 'full_name'));
  if (!name) return { error: 'חסר שם' };
  try {
    await query('UPDATE soldiers SET full_name = $2, notes = $3 WHERE id = $1', [text(fd, 'id'), name, text(fd, 'notes')]);
  } catch (e) {
    if (isDuplicate(e)) return { error: 'כבר יש חייל בשם הזה' };
    throw e;
  }
  return done('נשמר');
}

/** Approve an attachment (joins the end of the main list), or move back to pending. */
export async function setPending(fd: FormData): Promise<Result> {
  await requireAuth();
  await query(`UPDATE soldiers SET pending = $2::boolean, position = nextval(pg_get_serial_sequence('soldiers', 'position')) WHERE id = $1`,
    [text(fd, 'id'), text(fd, 'pending') === '1']);
  return done();
}

/** Where things stand with a soldier. Waiting for something implies they already talked. */
export async function setTalk(soldierId: string, talk: Talk): Promise<Result> {
  await requireAuth();
  if (!(talk in TALK)) return { error: 'מצב לא מוכר' };
  await query('UPDATE soldiers SET talked = $2::boolean, waiting = $3 WHERE id = $1',
    [soldierId, talk !== 'none', talk === 'terms' || talk === 'letter' ? talk : '']);
  return done();
}

export async function setWantsRelease(soldierId: string, on: boolean): Promise<Result> {
  await requireAuth();
  await query('UPDATE soldiers SET wants_release = $2::boolean WHERE id = $1', [soldierId, on]);
  return done();
}

export async function deleteSoldier(fd: FormData): Promise<Result> {
  await requireAuth();
  await query('DELETE FROM soldiers WHERE id = $1', [text(fd, 'id')]);
  revalidatePath('/', 'layout');
  redirect('/soldiers');
}

// ---------- Call-ups ----------
export async function saveCallup(fd: FormData): Promise<Result> {
  await requireAuth();
  const [id, title, start, end, notes] = ['id', 'title', 'start_date', 'end_date', 'notes'].map((k) => text(fd, k));
  if (!title) return { error: 'חסר שם לגיוס' };
  const bad = badRange(start, end);
  if (bad) return { error: bad };
  if (!id) {
    const [row] = await query<{ id: string }>(
      'INSERT INTO callups (title, start_date, end_date, notes) VALUES ($1, $2, $3, $4) RETURNING id', [title, start, end, notes]);
    revalidatePath('/', 'layout');
    redirect(`/callups/${row.id}`);
  }
  await query('UPDATE callups SET title = $2, start_date = $3, end_date = $4, notes = $5 WHERE id = $1', [id, title, start, end, notes]);
  // Personal dates that no longer fit inside the call-up go back to its full range.
  await query(`UPDATE callup_soldiers SET from_date = NULL, to_date = NULL
    WHERE callup_id = $1 AND (from_date < $2::date OR from_date > $3::date OR to_date < $2::date OR to_date > $3::date)`, [id, start, end]);
  return done('נשמר');
}

export async function deleteCallup(fd: FormData): Promise<Result> {
  await requireAuth();
  await query('DELETE FROM callups WHERE id = $1', [text(fd, 'id')]);
  revalidatePath('/', 'layout');
  redirect('/');
}

export async function setAssigned(callupId: string, soldierId: string, on: boolean): Promise<Result> {
  await requireAuth();
  if (on) await query('INSERT INTO callup_soldiers (callup_id, soldier_id) VALUES ($1, $2) ON CONFLICT DO NOTHING', [callupId, soldierId]);
  else await query('DELETE FROM callup_soldiers WHERE callup_id = $1 AND soldier_id = $2', [callupId, soldierId]);
  return done();
}

export async function assignAll(fd: FormData): Promise<Result> {
  await requireAuth();
  await query('INSERT INTO callup_soldiers (callup_id, soldier_id) SELECT $1::uuid, id FROM soldiers WHERE NOT pending ON CONFLICT DO NOTHING', [text(fd, 'id')]);
  return done();
}

export async function setAssignmentDates(callupId: string, soldierId: string, from: string, to: string): Promise<Result> {
  await requireAuth();
  const bad = badRange(from, to);
  if (bad) return { error: bad };
  const rows = await query(`UPDATE callup_soldiers a
    SET from_date = nullif($3::date, c.start_date), to_date = nullif($4::date, c.end_date)
    FROM callups c WHERE c.id = a.callup_id AND a.callup_id = $1 AND a.soldier_id = $2
      AND $3::date >= c.start_date AND $4::date <= c.end_date RETURNING a.soldier_id`, [callupId, soldierId, from, to]);
  if (!rows.length) return { error: 'התאריכים מחוץ לטווח של הגיוס' };
  return done();
}

// ---------- Constraints ----------
export async function addConstraint(fd: FormData): Promise<Result> {
  await requireAuth();
  const soldier = text(fd, 'soldier_id');
  const start = text(fd, 'start_date');
  const weekly = /^[0-6]$/.test(text(fd, 'weekday')) ? Number(text(fd, 'weekday')) : null;
  // No end date: a single day, or a full year when it repeats weekly.
  const end = text(fd, 'end_date') || (weekly !== null && isDate(start) ? new Date(Date.parse(start) + 364 * 86_400_000).toISOString().slice(0, 10) : start);
  if (!soldier) return { error: 'צריך לבחור חייל' };
  const bad = badRange(start, end);
  if (bad) return { error: bad };
  if (weekly !== null && !days(start, end).some((d) => new Date(d).getUTCDay() === weekly)) return { error: 'היום שבחרת לא נמצא בין התאריכים' };
  await query('INSERT INTO constraints (soldier_id, start_date, end_date, weekday, reason) VALUES ($1, $2, $3, $4, $5)', [soldier, start, end, weekly, text(fd, 'reason')]);
  return done('האילוץ נוסף');
}

export async function deleteConstraint(fd: FormData): Promise<Result> {
  await requireAuth();
  await query('DELETE FROM constraints WHERE id = $1', [text(fd, 'id')]);
  return done();
}

export async function deleteDocument(fd: FormData): Promise<Result> {
  await requireAuth();
  await query('DELETE FROM documents WHERE id = $1', [text(fd, 'id')]);
  return done();
}

// ---------- Forms ----------
export async function saveForm(fd: FormData): Promise<Result> {
  await requireAuth();
  const id = text(fd, 'id');
  const title = clean(text(fd, 'title'));
  if (!title) return { error: 'חסר שם לטופס' };
  if (id) {
    await query('UPDATE forms SET title = $2 WHERE id = $1', [id, title]);
    return done('נשמר');
  }
  await query('INSERT INTO forms (title) VALUES ($1)', [title]);
  return done('הטופס נוסף');
}

export async function deleteForm(fd: FormData): Promise<Result> {
  await requireAuth();
  await query('DELETE FROM forms WHERE id = $1', [text(fd, 'id')]);
  revalidatePath('/', 'layout');
  redirect('/forms');
}

export async function setFilled(formId: string, soldierId: string, filled: boolean): Promise<Result> {
  await requireAuth();
  if (filled) await query('INSERT INTO form_filled (form_id, soldier_id) VALUES ($1, $2) ON CONFLICT DO NOTHING', [formId, soldierId]);
  else await query('DELETE FROM form_filled WHERE form_id = $1 AND soldier_id = $2', [formId, soldierId]);
  return done();
}
