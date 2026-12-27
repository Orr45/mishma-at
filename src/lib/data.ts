import 'server-only';
import { requireAuth } from './auth';
import { query } from './db';

export interface Soldier { id: string; full_name: string; notes: string; pending: boolean; talked: boolean; waiting: '' | 'terms' | 'letter'; wants_release: boolean }
export interface Callup { id: string; title: string; start_date: string; end_date: string; notes: string; soldiers: number }
export interface Assignment { callup_id: string; soldier_id: string; from_date: string; to_date: string }
export interface Constraint { id: string; soldier_id: string; full_name: string; start_date: string; end_date: string; weekday: number | null; reason: string }
export interface Doc { id: string; soldier_id: string | null; full_name: string | null; name: string; size: number; created: string }

async function read<T>(text: string, params: unknown[] = []) {
  await requireAuth();
  return query<T>(text, params);
}

const UUID = /^[0-9a-f-]{36}$/i;

/** Everyone, including soldiers whose attachment is not approved yet. */
export const getSoldiers = () =>
  read<Soldier>('SELECT id, full_name, notes, pending, talked, waiting, wants_release FROM soldiers ORDER BY position');

/** Only approved soldiers: these are the ones counted in call-ups and forms. */
export const getActiveSoldiers = async () => (await getSoldiers()).filter((s) => !s.pending);

export const getSoldier = async (id: string) =>
  UUID.test(id) ? (await read<Soldier>('SELECT id, full_name, notes, pending, talked, waiting, wants_release FROM soldiers WHERE id = $1', [id]))[0] : undefined;

export const getCallups = () =>
  read<Callup>(`SELECT c.id, c.title, c.start_date::text, c.end_date::text, c.notes,
      (SELECT count(*)::int FROM callup_soldiers a JOIN soldiers s ON s.id = a.soldier_id
        WHERE a.callup_id = c.id AND NOT s.pending) AS soldiers
    FROM callups c ORDER BY c.start_date DESC, c.title`);

export const getCallup = async (id: string) => (await getCallups()).find((c) => c.id === id);

export const getAssignments = () =>
  read<Assignment>(`SELECT a.callup_id, a.soldier_id,
      coalesce(a.from_date, c.start_date)::text AS from_date,
      coalesce(a.to_date, c.end_date)::text AS to_date
    FROM callup_soldiers a JOIN callups c ON c.id = a.callup_id
    JOIN soldiers s ON s.id = a.soldier_id WHERE NOT s.pending`);

export const getConstraints = () =>
  read<Constraint>(`SELECT x.id, x.soldier_id, s.full_name, x.start_date::text, x.end_date::text, x.weekday, x.reason
    FROM constraints x JOIN soldiers s ON s.id = x.soldier_id ORDER BY x.start_date, s.full_name`);

export const getDocuments = () =>
  read<Doc>(`SELECT d.id, d.soldier_id, s.full_name, d.name, d.size,
      (d.created_at AT TIME ZONE 'Asia/Jerusalem')::date::text AS created
    FROM documents d LEFT JOIN soldiers s ON s.id = d.soldier_id ORDER BY d.created_at DESC`);

export interface Form { id: string; title: string; filled: string[] }

/** `filled` = ids of the soldiers who filled the form. */
export const getForms = () =>
  read<Form>(`SELECT f.id, f.title,
      coalesce((SELECT json_agg(x.soldier_id) FROM form_filled x
        JOIN soldiers s ON s.id = x.soldier_id WHERE x.form_id = f.id AND NOT s.pending), '[]'::json) AS filled
    FROM forms f ORDER BY f.created_at DESC`);
