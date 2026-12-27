import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { COOKIE, verifyToken } from './session';

export async function isSignedIn() {
  return verifyToken((await cookies()).get(COOKIE)?.value);
}

/** Every page and action calls this itself; proxy.ts is only the first gate. */
export async function requireAuth() {
  if (!(await isSignedIn())) redirect('/login');
}
