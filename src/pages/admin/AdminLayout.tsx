import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Package, FolderOpen, Inbox, Settings, LogOut, ShoppingBag, ExternalLink,
} from 'lucide-react';
import { useAdminAuth } from '@/context/AdminAuthContext';
import { useSettings } from '@/hooks/useSettings';

const navItems = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/categories', label: 'Categories', icon: FolderOpen },
  { to: '/admin/enquiries', label: 'Enquiries', icon: Inbox },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export function AdminLayout() {
  const { isAdmin, loading, signOut } = useAdminAuth();
  const { settings } = useSettings();
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-stone-100">
        <div className="h-8 w-8 animate-spin rounded-full border-[3px] border-stone-200 border-t-teal-700" role="status" aria-label="Loading" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-stone-100 px-4 text-center">
        <div>
          <h1 className="font-serif text-2xl text-stone-900">Administrator access only</h1>
          <p className="mx-auto mt-2 max-w-sm text-sm text-stone-500">
            Your account is not authorized to view this dashboard. If you believe this is a mistake,
            contact the site administrator.
          </p>
        </div>
      </div>
    );
  }

  const handleSignOut = async () => {
    await signOut();
    navigate('/admin', { replace: true });
  };

  return (
    <div className="min-h-screen bg-stone-100">
      <div className="flex">
        <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r border-stone-200 bg-white lg:flex">
          <div className="flex h-16 items-center gap-2.5 border-b border-stone-100 px-5">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-teal-800 text-white">
              <ShoppingBag className="h-4 w-4" strokeWidth={1.8} aria-hidden />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-stone-900">{settings.business_name}</p>
              <p className="text-[11px] text-stone-400">Owner Dashboard</p>
            </div>
          </div>
          <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Dashboard navigation">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-teal-50 text-teal-900'
                      : 'text-stone-600 hover:bg-stone-50 hover:text-stone-900'
                  }`
                }
              >
                <item.icon className="h-4.5 w-4.5" strokeWidth={1.8} aria-hidden />
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="space-y-1 border-t border-stone-100 px-3 py-4">
            <a
              href="/"
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-stone-500 transition hover:bg-stone-50 hover:text-stone-900"
            >
              <ExternalLink className="h-4.5 w-4.5" strokeWidth={1.8} aria-hidden />
              View Site
            </a>
            <button
              onClick={handleSignOut}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-stone-500 transition hover:bg-red-50 hover:text-red-700"
            >
              <LogOut className="h-4.5 w-4.5" strokeWidth={1.8} aria-hidden />
              Sign Out
            </button>
          </div>
        </aside>

        <div className="flex min-h-screen flex-1 flex-col lg:pl-60">
          <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/95 backdrop-blur lg:hidden">
            <div className="flex h-14 items-center justify-between px-4">
              <span className="font-serif text-base font-semibold text-stone-900">{settings.business_name}</span>
              <div className="flex items-center gap-1">
                <a href="/" className="rounded-lg p-2 text-stone-500 hover:bg-stone-100" aria-label="View site">
                  <ExternalLink className="h-5 w-5" />
                </a>
                <button onClick={handleSignOut} className="rounded-lg p-2 text-stone-500 hover:bg-red-50 hover:text-red-700" aria-label="Sign out">
                  <LogOut className="h-5 w-5" />
                </button>
              </div>
            </div>
            <nav className="flex gap-1 overflow-x-auto border-t border-stone-100 px-2 py-1.5" aria-label="Mobile dashboard navigation">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                      isActive ? 'bg-teal-50 text-teal-900' : 'text-stone-500 hover:bg-stone-100'
                    }`
                  }
                >
                  <item.icon className="h-3.5 w-3.5" aria-hidden />
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </header>

          <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
