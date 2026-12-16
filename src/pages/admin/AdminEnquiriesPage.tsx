import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, Package, Search, Inbox, MailCheck, MailWarning } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { usePageTitle } from '@/hooks/usePageMeta';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { EmptyState } from '@/components/ui/EmptyState';
import { Spinner } from '@/components/ui/Skeleton';
import { useToasts, ToastContainer } from '@/components/ui/Toast';
import type { Enquiry, EnquiryStatus, EmailDeliveryStatus } from '@/lib/types';

const statusLabels: Record<EnquiryStatus, string> = {
  new: 'New',
  read: 'Read',
  responded: 'Responded',
  archived: 'Archived',
};

const statusStyles: Record<EnquiryStatus, string> = {
  new: 'bg-amber-100 text-amber-800',
  read: 'bg-teal-100 text-teal-800',
  responded: 'bg-emerald-100 text-emerald-800',
  archived: 'bg-stone-100 text-stone-500',
};

const deliveryBadge: Record<EmailDeliveryStatus, { label: string; icon: typeof Mail; className: string }> = {
  pending: { label: 'Email pending', icon: Mail, className: 'text-stone-500' },
  sent: { label: 'Email sent', icon: MailCheck, className: 'text-emerald-600' },
  failed: { label: 'Email failed', icon: MailWarning, className: 'text-red-600' },
};

export function AdminEnquiriesPage() {
  usePageTitle('Enquiries');
  const { toasts, push, dismiss } = useToasts();

  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | EnquiryStatus>('all');
  const [selected, setSelected] = useState<Enquiry | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('enquiries')
      .select('*, products ( id, name, slug, sku )')
      .order('created_at', { ascending: false });
    if (!error && data) setEnquiries(data as unknown as Enquiry[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    let result = enquiries;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      result = result.filter(
        (e) =>
          e.customer_name.toLowerCase().includes(q) ||
          e.customer_email.toLowerCase().includes(q) ||
          (e.products?.name ?? '').toLowerCase().includes(q),
      );
    }
    if (statusFilter !== 'all') {
      result = result.filter((e) => e.status === statusFilter);
    }
    return result;
  }, [enquiries, search, statusFilter]);

  const updateStatus = async (enquiry: Enquiry, status: EnquiryStatus) => {
    const { error } = await supabase.from('enquiries').update({ status }).eq('id', enquiry.id);
    if (error) {
      push('error', 'Could not update the enquiry.');
      return;
    }
    setEnquiries((prev) => prev.map((e) => (e.id === enquiry.id ? { ...e, status } : e)));
    if (selected?.id === enquiry.id) setSelected({ ...selected, status });
    push('success', `Marked as ${statusLabels[status].toLowerCase()}.`);
  };

  const markReadOnOpen = async (enquiry: Enquiry) => {
    setSelected(enquiry);
    if (enquiry.status === 'new') {
      await updateStatus(enquiry, 'read');
    }
  };

  const newCount = enquiries.filter((e) => e.status === 'new').length;

  return (
    <>
      <ToastContainer toasts={toasts} onDismiss={dismiss} />
      <div className="mx-auto max-w-7xl">
        <div>
          <h1 className="font-serif text-2xl text-stone-900">Enquiries</h1>
          <p className="mt-1 text-sm text-stone-500">
            Customer messages, saved even when email delivery fails.
            {newCount > 0 && <span className="ml-2 font-medium text-amber-700">{newCount} new</span>}
          </p>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative max-w-xs flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" aria-hidden />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email or product…"
              aria-label="Search enquiries"
              className="w-full rounded-lg border border-stone-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-600/25"
            />
          </div>
          <div className="flex gap-2">
            {(['all', 'new', 'read', 'responded', 'archived'] as const).map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium capitalize transition ${
                  statusFilter === s ? 'bg-stone-900 text-white' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6">
          {loading ? (
            <Spinner />
          ) : filtered.length === 0 ? (
            <EmptyState
              icon="inbox"
              title={enquiries.length === 0 ? 'No enquiries yet' : 'No matches'}
              message={
                enquiries.length === 0
                  ? 'When customers enquire about products, their messages appear here and in your email inbox.'
                  : 'No enquiries match your search or filter.'
              }
            />
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white">
              <table className="min-w-full divide-y divide-stone-100 text-sm">
                <thead>
                  <tr className="bg-stone-50 text-left text-xs uppercase tracking-wider text-stone-500">
                    <th className="px-4 py-3 font-medium">Customer</th>
                    <th className="hidden px-4 py-3 font-medium md:table-cell">Product</th>
                    <th className="hidden px-4 py-3 font-medium lg:table-cell">Date</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="hidden px-4 py-3 font-medium sm:table-cell">Email</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {filtered.map((enquiry) => {
                    const delivery = deliveryBadge[enquiry.email_delivery_status];
                    return (
                      <tr
                        key={enquiry.id}
                        onClick={() => markReadOnOpen(enquiry)}
                        className="cursor-pointer transition hover:bg-stone-50/70"
                      >
                        <td className="px-4 py-3">
                          <p className={`truncate ${enquiry.status === 'new' ? 'font-semibold text-stone-900' : 'font-medium text-stone-700'}`}>
                            {enquiry.customer_name}
                          </p>
                          <p className="truncate text-xs text-stone-400">{enquiry.customer_email}</p>
                        </td>
                        <td className="hidden max-w-[220px] px-4 py-3 md:table-cell">
                          <p className="truncate text-stone-600">{enquiry.products?.name ?? 'General enquiry'}</p>
                        </td>
                        <td className="hidden whitespace-nowrap px-4 py-3 text-stone-500 lg:table-cell">
                          {new Date(enquiry.created_at).toLocaleDateString()} {new Date(enquiry.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${statusStyles[enquiry.status]}`}>
                            {statusLabels[enquiry.status]}
                          </span>
                        </td>
                        <td className="hidden px-4 py-3 sm:table-cell">
                          <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${delivery.className}`}>
                            <delivery.icon className="h-3.5 w-3.5" aria-hidden />
                            {delivery.label}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <Modal open={!!selected} onClose={() => setSelected(null)} title="Enquiry Details" size="lg">
        {selected && (
          <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-stone-400">Customer</p>
                <p className="mt-1 font-medium text-stone-900">{selected.customer_name}</p>
                <a
                  href={`mailto:${selected.customer_email}`}
                  className="mt-1 inline-flex items-center gap-1.5 text-sm text-teal-800 hover:underline"
                >
                  <Mail className="h-3.5 w-3.5" aria-hidden />
                  {selected.customer_email}
                </a>
                {selected.customer_phone && (
                  <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-stone-600">
                    <Phone className="h-3.5 w-3.5" aria-hidden />
                    {selected.customer_phone}
                  </p>
                )}
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-stone-400">Product</p>
                {selected.products ? (
                  <>
                    <p className="mt-1 font-medium text-stone-900">{selected.products.name}</p>
                    <p className="text-xs text-stone-500">Code: {selected.products.sku || 'N/A'}</p>
                    <Link to="/admin/products" className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-teal-800 hover:underline">
                      <Package className="h-3 w-3" aria-hidden />
                      View in products
                    </Link>
                  </>
                ) : (
                  <p className="mt-1 text-stone-500">General enquiry</p>
                )}
                {selected.quantity !== null && (
                  <p className="mt-1 text-sm text-stone-600">Quantity interested: {selected.quantity}</p>
                )}
              </div>
            </div>

            <div className="rounded-xl bg-stone-50 p-4">
              <p className="text-xs font-medium uppercase tracking-wider text-stone-400">Message</p>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-stone-800">{selected.message}</p>
            </div>

            {selected.email_delivery_status === 'failed' && selected.email_error && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4" role="alert">
                <p className="flex items-center gap-1.5 text-sm font-medium text-red-800">
                  <MailWarning className="h-4 w-4" aria-hidden />
                  Email delivery failed
                </p>
                <p className="mt-1 text-xs text-red-700">{selected.email_error}</p>
                <p className="mt-1 text-xs text-red-600">The enquiry is safely saved above — reply to the customer by email.</p>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-4">
              <div className="flex flex-wrap gap-2">
                {(['new', 'read', 'responded', 'archived'] as EnquiryStatus[]).map((s) => (
                  <button
                    key={s}
                    onClick={() => updateStatus(selected, s)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                      selected.status === s
                        ? 'bg-stone-900 text-white'
                        : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                    }`}
                  >
                    {statusLabels[s]}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <a
                  href={`mailto:${selected.customer_email}?subject=Re: Your product enquiry`}
                  className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-teal-800"
                >
                  <Mail className="h-4 w-4" aria-hidden />
                  Reply by Email
                </a>
                <Button variant="outline" onClick={() => setSelected(null)}>Close</Button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
