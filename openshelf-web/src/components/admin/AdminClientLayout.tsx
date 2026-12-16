'use client';
import { useEffect, useState } from 'react';
import { http } from '@/lib/api';
import { useAuthStore } from '@/store/auth.store';
import { AdminSidebar, AdminTabs, type Counts } from '@/components/admin/AdminSidebar';

/**
 * Staff pages use the same tokens and header as the rest of the site. The
 * only differences are the section nav and denser tables on desktop.
 */
export function AdminClientLayout({ role, children }: { role: string; children: React.ReactNode }) {
  const storeRole = useAuthStore((s) => s.user?.role);
  const isAdmin = (storeRole ?? role) === 'ADMIN';
  const [counts, setCounts] = useState<Counts>({});

  useEffect(() => {
    Promise.allSettled([http.get('/admin/pending?limit=1'), http.get('/admin/quarantine')]).then(
      ([p, q]) =>
        setCounts({
          pending: p.status === 'fulfilled' ? p.value.data?.meta?.total : undefined,
          quarantine:
            q.status === 'fulfilled'
              ? Array.isArray(q.value.data)
                ? q.value.data.length
                : q.value.data?.meta?.total
              : undefined,
        })
    );
  }, []);

  return (
    <div className="mx-auto w-full max-w-[90rem] px-4 sm:px-6 lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-10 lg:px-8">
      <aside className="hidden lg:block">
        <div className="sticky top-14 max-h-[calc(100dvh-3.5rem)] overflow-y-auto py-8">
          <AdminSidebar isAdmin={isAdmin} counts={counts} />
        </div>
      </aside>
      <div className="min-w-0 pb-12">
        <div className="lg:hidden">
          <AdminTabs isAdmin={isAdmin} counts={counts} />
        </div>
        <div className="pt-6 lg:pt-8">{children}</div>
      </div>
    </div>
  );
}
