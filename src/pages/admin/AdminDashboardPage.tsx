import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, FolderOpen, Inbox, MailCheck, ArrowRight, Clock3 } from 'lucide-react';
import { supabase, supabaseConfigured } from '@/lib/supabase';
import { useAdminAuth } from '@/context/AdminAuthContext';
import { usePageTitle } from '@/hooks/usePageMeta';
import type { Product, Enquiry } from '@/lib/types';

interface Stats {
  totalProducts: number;
  activeProducts: number;
  draftProducts: number;
  totalEnquiries: number;
  newEnquiries: number;
}

function StatCard({ label, value, tone = 'default' }: { label: string; value: number | string; tone?: 'default' | 'accent' | 'warning' }) {
  const tones = {
    default: 'bg-white border-stone-200 text-stone-900',
    accent: 'bg-teal-800 border-teal-800 text-white',
    warning: 'bg-amber-50 border-amber-200 text-amber-900',
  };
  return (
    <div className={`rounded-2xl border p-5 shadow-sm ${tones[tone]}`}>
      <p className="text-xs font-medium uppercase tracking-wider opacity-70">{label}</p>
      <p className="mt-2 font-serif text-3xl">{value}</p>
    </div>
  );
}

export function AdminDashboardPage() {
  usePageTitle('Dashboard');
  const { session } = useAdminAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentEnquiries, setRecentEnquiries] = useState<Enquiry[]>([]);
  const [recentProducts, setRecentProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      if (!supabaseConfigured) {
        setStats({ totalProducts: 0, draftProducts: 0, activeProducts: 0, totalEnquiries: 0, newEnquiries: 0 });
        setRecentEnquiries([]);
        setRecentProducts([]);
        setLoading(false);
        return;
      }
      const [productsRes, draftsRes, activeRes, enquiriesRes, newRes, recentEnqRes, recentProdRes] =
        await Promise.all([
          supabase.from('products').select('id', { count: 'exact', head: true }),
          supabase.from('products').select('id', { count: 'exact', head: true }).eq('status', 'draft'),
          supabase.from('products').select('id', { count: 'exact', head: true }).eq('status', 'active'),
          supabase.from('enquiries').select('id', { count: 'exact', head: true }),
          supabase.from('enquiries').select('id', { count: 'exact', head: true }).eq('status', 'new'),
          supabase
            .from('enquiries')
            .select('*, products ( id, name, slug, sku )')
            .order('created_at', { ascending: false })
            .limit(5),
          supabase
            .from('products')
            .select('*, categories ( id, name, slug ), product_images ( * )')
            .order('created_at', { ascending: false })
            .limit(5),
        ]);

      if (cancelled) return;
      setStats({
        totalProducts: productsRes.count ?? 0,
        draftProducts: draftsRes.count ?? 0,
        activeProducts: activeRes.count ?? 0,
        totalEnquiries: enquiriesRes.count ?? 0,
        newEnquiries: newRes.count ?? 0,
      });
      setRecentEnquiries((recentEnqRes.data as Enquiry[]) ?? []);
      setRecentProducts((recentProdRes.data as unknown as Product[]) ?? []);
      setLoading(false);
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [session]);

  if (loading || !stats) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-[3px] border-stone-200 border-t-teal-700" role="status" aria-label="Loading" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl">
      <h1 className="font-serif text-2xl text-stone-900">Dashboard Overview</h1>
      <p className="mt-1 text-sm text-stone-500">A quick look at your catalog and enquiries.</p>

      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-5">
        <StatCard label="Total Products" value={stats.totalProducts} />
        <StatCard label="Active" value={stats.activeProducts} />
        <StatCard label="Drafts" value={stats.draftProducts} />
        <StatCard label="Total Enquiries" value={stats.totalEnquiries} />
        <StatCard label="New Enquiries" value={stats.newEnquiries} tone={stats.newEnquiries > 0 ? 'warning' : 'default'} />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-stone-200 bg-white">
          <div className="flex items-center justify-between border-b border-stone-100 px-5 py-4">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-stone-900">
              <Inbox className="h-4 w-4 text-teal-800" aria-hidden />
              Recent Enquiries
            </h2>
            <Link to="/admin/enquiries" className="inline-flex items-center gap-1 text-xs font-medium text-teal-800 transition hover:gap-2">
              View all
              <ArrowRight className="h-3 w-3" aria-hidden />
            </Link>
          </div>
          {recentEnquiries.length === 0 ? (
            <div className="flex flex-col items-center px-5 py-10 text-center">
              <MailCheck className="h-8 w-8 text-stone-300" aria-hidden />
              <p className="mt-3 text-sm text-stone-500">No enquiries yet.</p>
              <p className="mt-1 text-xs text-stone-400">Customer enquiries will appear here.</p>
            </div>
          ) : (
            <ul className="divide-y divide-stone-100">
              {recentEnquiries.map((enquiry) => (
                <li key={enquiry.id} className="flex items-center justify-between gap-4 px-5 py-3.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-stone-900">{enquiry.customer_name}</p>
                    <p className="truncate text-xs text-stone-500">
                      {enquiry.products?.name ?? 'General enquiry'} · {new Date(enquiry.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  {enquiry.status === 'new' && (
                    <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-medium text-amber-800">New</span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white">
          <div className="flex items-center justify-between border-b border-stone-100 px-5 py-4">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-stone-900">
              <Package className="h-4 w-4 text-teal-800" aria-hidden />
              Recently Added Products
            </h2>
            <Link to="/admin/products" className="inline-flex items-center gap-1 text-xs font-medium text-teal-800 transition hover:gap-2">
              Manage
              <ArrowRight className="h-3 w-3" aria-hidden />
            </Link>
          </div>
          {recentProducts.length === 0 ? (
            <div className="flex flex-col items-center px-5 py-10 text-center">
              <FolderOpen className="h-8 w-8 text-stone-300" aria-hidden />
              <p className="mt-3 text-sm text-stone-500">No products yet.</p>
              <Link to="/admin/products" className="mt-2 text-xs font-medium text-teal-800 hover:underline">
                Add your first product
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-stone-100">
              {recentProducts.map((product) => (
                <li key={product.id} className="flex items-center justify-between gap-4 px-5 py-3.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-stone-900">{product.name}</p>
                    <p className="flex items-center gap-1.5 text-xs text-stone-500">
                      <Clock3 className="h-3 w-3" aria-hidden />
                      {new Date(product.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ${
                      product.status === 'active'
                        ? 'bg-emerald-100 text-emerald-800'
                        : product.status === 'draft'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-stone-100 text-stone-600'
                    }`}
                  >
                    {product.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
