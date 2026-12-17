import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Archive, ArchiveRestore, Trash2, Star, Search } from 'lucide-react';
import { supabase, publicImageUrl } from '@/lib/supabase';
import { usePageTitle } from '@/hooks/usePageMeta';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Input, Textarea, Select, FieldWrap } from '@/components/ui/Field';
import { EmptyState } from '@/components/ui/EmptyState';
import { Spinner } from '@/components/ui/Skeleton';
import { ImageManager } from '@/components/admin/ImageManager';
import { useToasts, ToastContainer } from '@/components/ui/Toast';
import type { Product, Category, ProductImage, ProductStatus, AvailabilityStatus, Specification } from '@/lib/types';
import { AVAILABILITY_LABELS, formatPrice } from '@/lib/types';

const PRODUCT_SELECT = `
  id, name, slug, sku, short_description, description, category_id, price, show_price,
  availability_status, status, is_featured, specifications, created_at, updated_at,
  categories ( id, name, slug ),
  product_images ( id, product_id, storage_path, alt_text, sort_order, is_primary, created_at )
`;

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function mapProduct(row: any): Product {
  return {
    ...row,
    specifications: Array.isArray(row.specifications) ? row.specifications : [],
    categories: row.categories ?? null,
    product_images: (row.product_images ?? []).sort((a: any, b: any) => {
      if (a.is_primary !== b.is_primary) return a.is_primary ? -1 : 1;
      return (a.sort_order ?? 0) - (b.sort_order ?? 0);
    }),
  };
}

interface FormState {
  name: string;
  slug: string;
  sku: string;
  short_description: string;
  description: string;
  category_id: string;
  price: string;
  show_price: boolean;
  availability_status: AvailabilityStatus;
  status: ProductStatus;
  is_featured: boolean;
  specifications: Specification[];
}

const emptyForm: FormState = {
  name: '',
  slug: '',
  sku: '',
  short_description: '',
  description: '',
  category_id: '',
  price: '',
  show_price: false,
  availability_status: 'in_stock',
  status: 'draft',
  is_featured: false,
  specifications: [],
};

export function AdminProductsPage() {
  usePageTitle('Manage Products');
  const { toasts, push, dismiss } = useToasts();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ProductStatus>('all');

  const [editing, setEditing] = useState<Product | null>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [formImages, setFormImages] = useState<ProductImage[]>([]);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const [productsRes, categoriesRes] = await Promise.all([
      supabase.from('products').select(PRODUCT_SELECT).order('created_at', { ascending: false }),
      supabase.from('categories').select('*').order('name'),
    ]);
    if (productsRes.data) setProducts((productsRes.data as any[]).map(mapProduct));
    if (categoriesRes.data) setCategories(categoriesRes.data);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    let result = products;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      result = result.filter(
        (p) => p.name.toLowerCase().includes(q) || (p.sku ?? '').toLowerCase().includes(q),
      );
    }
    if (statusFilter !== 'all') {
      result = result.filter((p) => p.status === statusFilter);
    }
    return result;
  }, [products, search, statusFilter]);

  const openCreate = () => {
    setForm(emptyForm);
    setFormImages([]);
    setFormError(null);
    setCreating(true);
  };

  const openEdit = (product: Product) => {
    setForm({
      name: product.name,
      slug: product.slug,
      sku: product.sku ?? '',
      short_description: product.short_description ?? '',
      description: product.description ?? '',
      category_id: product.category_id ?? '',
      price: product.price !== null ? String(product.price) : '',
      show_price: product.show_price,
      availability_status: product.availability_status,
      status: product.status,
      is_featured: product.is_featured,
      specifications: product.specifications.length > 0 ? [...product.specifications] : [],
    });
    setFormImages(product.product_images);
    setFormError(null);
    setEditing(product);
  };

  const closeForm = () => {
    setCreating(false);
    setEditing(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!form.name.trim()) {
      setFormError('Product name is required.');
      return;
    }

    setSaving(true);
    try {
      const slug = form.slug.trim() ? slugify(form.slug) : slugify(form.name);
      const payload = {
        name: form.name.trim(),
        slug,
        sku: form.sku.trim() || null,
        short_description: form.short_description.trim() || null,
        description: form.description.trim() || null,
        category_id: form.category_id || null,
        price: form.price.trim() ? Number(form.price) : null,
        show_price: form.show_price,
        availability_status: form.availability_status,
        status: form.status,
        is_featured: form.is_featured,
        specifications: form.specifications.filter((s) => s.name.trim() && s.value.trim()),
      };

      let productId: string;
      if (editing) {
        const { error } = await supabase.from('products').update(payload).eq('id', editing.id);
        if (error) {
          if (error.code === '23505') {
            setFormError('A product with this web address already exists. Try a different name.');
          } else {
            setFormError('Could not save the product. Please try again.');
          }
          return;
        }
        productId = editing.id;
        push('success', 'Product updated.');
      } else {
        const { data, error } = await supabase
          .from('products')
          .insert(payload)
          .select('id')
          .single();
        if (error || !data) {
          if (error?.code === '23505') {
            setFormError('A product with this web address already exists. Try a different name.');
          } else {
            setFormError('Could not create the product. Please try again.');
          }
          return;
        }
        productId = data.id;
        push('success', 'Product created. You can now add images.');
      }

      closeForm();
      await load();
      // If creating, reopen in edit mode so images can be attached right away.
      if (!editing) {
        const { data: fresh } = await supabase
          .from('products')
          .select(PRODUCT_SELECT)
          .eq('id', productId)
          .maybeSingle();
        if (fresh) openEdit(mapProduct(fresh));
      }
    } finally {
      setSaving(false);
    }
  };

  const toggleArchive = async (product: Product) => {
    const next: ProductStatus = product.status === 'archived' ? 'draft' : 'archived';
    const { error } = await supabase.from('products').update({ status: next }).eq('id', product.id);
    if (error) {
      push('error', 'Could not update the product.');
      return;
    }
    push('success', next === 'archived' ? 'Product archived.' : 'Product restored to draft.');
    load();
  };

  const toggleFeatured = async (product: Product) => {
    const { error } = await supabase
      .from('products')
      .update({ is_featured: !product.is_featured })
      .eq('id', product.id);
    if (error) {
      push('error', 'Could not update the product.');
      return;
    }
    load();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setDeleteTarget(null);

    const storagePaths = target.product_images.map((img) => img.storage_path);
    if (storagePaths.length > 0) {
      await supabase.storage.from('product-images').remove(storagePaths);
    }
    const { error } = await supabase.from('products').delete().eq('id', target.id);
    if (error) {
      push('error', 'Could not delete the product. Please try again.');
      return;
    }
    push('success', `Deleted "${target.name}" and its images.`);
    load();
  };

  const statusBadge = (status: ProductStatus) => {
    const styles: Record<ProductStatus, string> = {
      active: 'bg-emerald-100 text-emerald-800',
      draft: 'bg-amber-100 text-amber-800',
      archived: 'bg-stone-100 text-stone-500',
    };
    return (
      <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium capitalize ${styles[status]}`}>
        {status}
      </span>
    );
  };

  return (
    <>
      <ToastContainer toasts={toasts} onDismiss={dismiss} />
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-2xl text-stone-900">Products</h1>
            <p className="mt-1 text-sm text-stone-500">Add, edit and organize your catalog.</p>
          </div>
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" aria-hidden />
            Add Product
          </Button>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative max-w-xs flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" aria-hidden />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or SKU…"
              aria-label="Search products"
              className="w-full rounded-lg border border-stone-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-600/25"
            />
          </div>
          <Select label="" id="status-filter" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)} className="sm:w-44">
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </Select>
        </div>

        <div className="mt-6">
          {loading ? (
            <Spinner />
          ) : filtered.length === 0 ? (
            <EmptyState
              title={products.length === 0 ? 'No products yet' : 'No matches'}
              message={
                products.length === 0
                  ? 'Add your first product to start building the catalog.'
                  : 'No products match your search or filter.'
              }
              action={products.length === 0 ? { label: 'Add Product', onClick: openCreate } : undefined}
            />
          ) : (
            <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
              <table className="min-w-full divide-y divide-stone-100 text-sm">
                <thead>
                  <tr className="bg-stone-50 text-left text-xs uppercase tracking-wider text-stone-500">
                    <th className="px-4 py-3 font-medium">Product</th>
                    <th className="hidden px-4 py-3 font-medium md:table-cell">Category</th>
                    <th className="hidden px-4 py-3 font-medium sm:table-cell">Price</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {filtered.map((product) => {
                    const primary = product.product_images.find((img) => img.is_primary) ?? product.product_images[0];
                    return (
                      <tr key={product.id} className="hover:bg-stone-50/60">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-stone-100">
                              {primary ? (
                                <img
                                  src={publicImageUrl(primary.storage_path) ?? ''}
                                  alt=""
                                  loading="lazy"
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center text-stone-300 text-xs">—</div>
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="truncate font-medium text-stone-900">{product.name}</p>
                              <p className="text-xs text-stone-400">{product.sku || 'No SKU'} · {product.product_images.length} images</p>
                            </div>
                          </div>
                        </td>
                        <td className="hidden px-4 py-3 text-stone-600 md:table-cell">{product.categories?.name ?? '—'}</td>
                        <td className="hidden px-4 py-3 text-stone-600 sm:table-cell">
                          {product.show_price && product.price !== null ? formatPrice(product.price, true) : 'Hidden'}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            {statusBadge(product.status)}
                            {product.is_featured && (
                              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-label="Featured" />
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => toggleFeatured(product)}
                              className="rounded-lg p-2 text-stone-400 transition hover:bg-amber-50 hover:text-amber-600"
                              title={product.is_featured ? 'Remove from featured' : 'Mark as featured'}
                              aria-label={product.is_featured ? 'Remove from featured' : 'Mark as featured'}
                            >
                              <Star className={`h-4 w-4 ${product.is_featured ? 'fill-amber-400 text-amber-400' : ''}`} />
                            </button>
                            <button
                              onClick={() => openEdit(product)}
                              className="rounded-lg p-2 text-stone-400 transition hover:bg-teal-50 hover:text-teal-700"
                              title="Edit"
                              aria-label={`Edit ${product.name}`}
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => toggleArchive(product)}
                              className="rounded-lg p-2 text-stone-400 transition hover:bg-stone-100 hover:text-stone-700"
                              title={product.status === 'archived' ? 'Restore' : 'Archive'}
                              aria-label={product.status === 'archived' ? 'Restore product' : 'Archive product'}
                            >
                              {product.status === 'archived' ? <ArchiveRestore className="h-4 w-4" /> : <Archive className="h-4 w-4" />}
                            </button>
                            <button
                              onClick={() => setDeleteTarget(product)}
                              className="rounded-lg p-2 text-stone-400 transition hover:bg-red-50 hover:text-red-600"
                              title="Delete"
                              aria-label={`Delete ${product.name}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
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

      <Modal
        open={creating || !!editing}
        onClose={closeForm}
        title={editing ? `Edit: ${editing.name}` : 'Add Product'}
        size="lg"
      >
        <form onSubmit={handleSave} noValidate className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              id="product-name"
              label="Product Name"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <Input
              id="product-sku"
              label="SKU / Product Code"
              placeholder="e.g. CYW-AMI-001"
              value={form.sku}
              onChange={(e) => setForm({ ...form, sku: e.target.value })}
            />
          </div>

          <FieldWrap
            label="Web Address (slug)"
            htmlFor="product-slug"
            hint="Leave blank to generate from the name. Lowercase letters, numbers and dashes."
          >
            <div className="flex items-center gap-2">
              <span className="text-xs text-stone-400">/product/</span>
              <input
                id="product-slug"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                placeholder="auto-generated-from-name"
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-600/25"
              />
            </div>
          </FieldWrap>

          <Textarea
            id="product-short"
            label="Short Description"
            hint="Shown on product cards in the catalog."
            rows={2}
            value={form.short_description}
            onChange={(e) => setForm({ ...form, short_description: e.target.value })}
          />
          <Textarea
            id="product-desc"
            label="Full Description"
            rows={4}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />

          <div className="grid gap-4 sm:grid-cols-3">
            <Select
              id="product-category"
              label="Category"
              value={form.category_id}
              onChange={(e) => setForm({ ...form, category_id: e.target.value })}
            >
              <option value="">No category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>{category.name}</option>
              ))}
            </Select>
            <Input
              id="product-price"
              label="Price (INR ₹)"
              type="number"
              step="0.01"
              min="0"
              placeholder="Leave blank for none"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
            />
            <Select
              id="product-availability"
              label="Availability"
              value={form.availability_status}
              onChange={(e) => setForm({ ...form, availability_status: e.target.value as AvailabilityStatus })}
            >
              {Object.entries(AVAILABILITY_LABELS).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </Select>
          </div>

          <div className="grid gap-3 rounded-xl border border-stone-200 bg-stone-50 p-4 sm:grid-cols-3">
            <label className="flex items-center gap-2.5 text-sm text-stone-700">
              <input
                type="checkbox"
                checked={form.show_price}
                onChange={(e) => setForm({ ...form, show_price: e.target.checked })}
                className="h-4 w-4 rounded border-stone-300 text-teal-700 focus:ring-teal-600/30"
              />
              Show price publicly
            </label>
            <label className="flex items-center gap-2.5 text-sm text-stone-700">
              <input
                type="checkbox"
                checked={form.is_featured}
                onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
                className="h-4 w-4 rounded border-stone-300 text-teal-700 focus:ring-teal-600/30"
              />
              Featured on home page
            </label>
            <Select
              id="product-status"
              label="Status"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value as ProductStatus })}
            >
              <option value="draft">Draft (hidden)</option>
              <option value="active">Active (visible)</option>
              <option value="archived">Archived</option>
            </Select>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <p className="text-sm font-medium text-stone-700">Specifications</p>
              <button
                type="button"
                onClick={() => setForm({ ...form, specifications: [...form.specifications, { name: '', value: '' }] })}
                className="inline-flex items-center gap-1 text-xs font-medium text-teal-800 hover:underline"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden />
                Add specification
              </button>
            </div>
            {form.specifications.length === 0 ? (
              <p className="text-xs text-stone-400">No specifications yet — e.g. Size: 90 x 90 cm.</p>
            ) : (
              <div className="space-y-2">
                {form.specifications.map((spec, i) => (
                  <div key={i} className="flex gap-2">
                    <input
                      value={spec.name}
                      onChange={(e) => {
                        const next = [...form.specifications];
                        next[i] = { ...next[i], name: e.target.value };
                        setForm({ ...form, specifications: next });
                      }}
                      placeholder="Name (e.g. Size)"
                      aria-label={`Specification ${i + 1} name`}
                      className="w-1/3 rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-teal-700 focus:outline-none"
                    />
                    <input
                      value={spec.value}
                      onChange={(e) => {
                        const next = [...form.specifications];
                        next[i] = { ...next[i], value: e.target.value };
                        setForm({ ...form, specifications: next });
                      }}
                      placeholder="Value (e.g. 90 x 90 cm)"
                      aria-label={`Specification ${i + 1} value`}
                      className="flex-1 rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-teal-700 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, specifications: form.specifications.filter((_, j) => j !== i) })}
                      className="rounded-lg p-2 text-stone-400 hover:bg-red-50 hover:text-red-600"
                      aria-label={`Remove specification ${i + 1}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {editing && (
            <div className="border-t border-stone-100 pt-5">
              <ImageManager productId={editing.id} images={formImages} onChange={setFormImages} />
            </div>
          )}
          {!editing && (
            <p className="rounded-lg bg-teal-50 px-4 py-3 text-xs text-teal-900">
              Save the product first — then you can upload its images.
            </p>
          )}

          {formError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
              {formError}
            </div>
          )}

          <div className="flex justify-end gap-3 border-t border-stone-100 pt-4">
            <Button type="button" variant="outline" onClick={closeForm}>Cancel</Button>
            <Button type="submit" loading={saving}>
              {editing ? 'Save Changes' : 'Create Product'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete product?"
        message={`This permanently deletes "${deleteTarget?.name}" and all of its images. This cannot be undone.`}
        confirmLabel="Delete Product"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
}
