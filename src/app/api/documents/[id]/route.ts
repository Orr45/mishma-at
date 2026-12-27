import { isSignedIn } from '@/lib/auth';
import { query } from '@/lib/db';

// Only these open in the browser; anything else is downloaded, never executed.
const INLINE = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp', 'image/gif'];

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isSignedIn())) return new Response('Unauthorized', { status: 401 });
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return new Response('Not found', { status: 404 });
  const [doc] = await query<{ name: string; mime: string; data: string }>(
    `SELECT name, mime, encode(data, 'base64') AS data FROM documents WHERE id = $1`, [id]);
  if (!doc) return new Response('Not found', { status: 404 });
  const inline = INLINE.includes(doc.mime);
  return new Response(new Uint8Array(Buffer.from(doc.data, 'base64')), {
    headers: {
      'Content-Type': inline ? doc.mime : 'application/octet-stream',
      'Content-Disposition': `${inline ? 'inline' : 'attachment'}; filename*=UTF-8''${encodeURIComponent(doc.name)}`,
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'private, no-store',
    },
  });
}
