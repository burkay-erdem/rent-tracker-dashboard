import { DemoBanner } from '@/components/demo-banner';
import { MobileNav, Sidebar } from '@/components/sidebar';
import { isDemoMode } from '@/lib/session';
import { logout } from '../login/actions';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const demo = isDemoMode();
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        {demo && <DemoBanner />}
        <MobileNav />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">{children}</main>
        {!demo && (
          <form action={logout} className="px-6 pb-6 text-right">
            <button className="text-xs text-slate-500 hover:text-slate-800">Çıkış yap</button>
          </form>
        )}
      </div>
    </div>
  );
}
