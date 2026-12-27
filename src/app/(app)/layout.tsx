import Navbar from '@/components/Navbar';
import { requireAuth } from '@/lib/auth';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  await requireAuth();
  return (
    <div className="min-h-screen pb-24 lg:pb-8">
      <Navbar />
      <main className="max-w-4xl mx-auto px-4 py-6 space-y-6">{children}</main>
    </div>
  );
}
