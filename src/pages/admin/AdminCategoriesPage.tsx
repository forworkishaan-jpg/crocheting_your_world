import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, Pencil, Trash2, FolderOpen, Package } from 'lucide-react';
import { supabase, publicImageUrl } from '@/lib/supabase';
import { usePageTitle } from '@/hooks/usePageMeta';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Input, Textarea } from '@/components/ui/Field';
import { EmptyState } from '@/components/ui/EmptyState';
import { Spinner } from '@/components/ui/Skeleton';
import { useToasts, ToastContainer } from '@/components/ui/Toast';
import type { Category } from '@/lib/types';

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

interface CategoryWithCount extends Category {
  product_count: number;
}

interface FormState {
  name: string;
  slug: string;
  description: string;
}

const emptyForm: FormState = { name: '', slug: '', description: '' };

export function AdminCategoriesPage() {
  usePageTitle('Manage Categories');
  const { toasts, push, dismiss } = useToasts();

  const [categories, setCategories] = useState<CategoryWithCount[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<CategoryWithCount | null>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CategoryWithCount | null>(null);
  const [reassignTarget, setReassignTarget] = useState<CategoryWithCount | null>(null);
  const [reassignTo, setReassignTo] = useState('');
  const [reassignBusy, setReassignBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const [catsRes, productsRes] = await Promise.all([
      supabase.from('categories').select('*').order('name'),
      supabase.from('products').select('category_id'),
    ]);
    const counts = new Map<string, number>();
    for (const row of productsRes.data ?? []) {
      const cid = (row as { category_id: string | null }).category_id;
      if (cid) counts.set(cid, (counts.get(cid) ?? 0) + 1);
    }
    setCategories(
      (catsRes.data ?? []).map((c) => ({ ...c, product_count: counts.get(c.id) ?? 0 })),
    );
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setForm(emptyForm);
    setFormError(null);
    setCreating(true);
  };

  const openEdit = (category: CategoryWithCount) => {
    setForm({ name: category.name, slug: category.slug, description: category.description ?? '' });
    setFormError(null);
    setEditing(category);
  };

  const closeForm = () => {
    setCreating(false);
    setEditing(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!form.name.trim()) {
      setFormError('Category name is required.');
      return;
    }
    setSaving(true);
    try {
      const slug = form.slug.trim() ? slugify(form.slug) : slugify(form.name);
      const payload = {
        name: form.name.trim(),
        slug,
        description: form.description.trim() || null,
      };
      const { error } = editing
        ? await supabase.from('categories').update(payload).eq('id', editing.id)
        : await supabase.from('categories').insert(payload);
      if (error) {
        setFormError(
          error.code === '23505'
            ? 'A category with this web address already exists.'
            : 'Could not save the category. Please try again.',
        );
        return;
      }
      push('success', editing ? 'Category updated.' : 'Category created.');
      closeForm();
      load();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setDeleteTarget(null);
    if (target.product_count > 0) {
      push('error', `"${target.name}" still has ${target.product_count} product${target.product_count === 1 ? '' : 's'}. Reassign them first.`);
      return;
    }
    if (target.image_path) {
      await supabase.storage.from('product-images').remove([target.image_path]);
    }
    const { error } = await supabase.from('categories').delete().eq('id', target.id);
    if (error) {
      push('error', 'Could not delete the category. Please try again.');
      return;
    }
    push('success', `Deleted "${target.name}".`);
    load();
  };

  const handleReassignAndDelete = async () => {
    if (!reassignTarget) return;
    const target = reassignTarget;
    setReassignBusy(true);
    try {
      if (reassignTo) {
        const { error: moveError } = await supabase
          .from('products')
          .update({ category_id: reassignTo })
          .eq('category_id', target.id);
        if (moveError) {
          push('error', 'Could not reassign the products. Please try again.');
          return;
        }
      } else {
        const { error: clearError } = await supabase
          .from('products')
          .update({ category_id: null })
          .eq('category_id', target.id);
        if (clearError) {
          push('error', 'Could not detach the products. Please try again.');
          return;
        }
      }
      if (target.image_path) {
        await supabase.storage.from('product-images').remove([target.image_path]);
      }
      const { error } = await supabase.from('categories').delete().eq('id', target.id);
      if (error) {
        push('error', 'Could not delete the category. Please try again.');
        return;
      }
      push('success', `Deleted "${target.name}" and moved its products.`);
      setReassignTarget(null);
      setReassignTo('');
      load();
    } finally {
      setReassignBusy(false);
    }
  };

  const otherCategories = useMemo(
    () => categories.filter((c) => c.id !== reassignTarget?.id),
    [categories, reassignTarget],
  );

  return (
    <>
      <ToastContainer toasts={toasts} onDismiss={dismiss} />
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-2xl text-stone-900">Categories</h1>
            <p className="mt-1 text-sm text-stone-500">Organize products into collections.</p>
          </div>
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" aria-hidden />
            Add Category
          </Button>
        </div>

        <div className="mt-6">
          {loading ? (
            <Spinner />
          ) : categories.length === 0 ? (
            <EmptyState
              title="No categories yet"
              message="Categories group related products on the site and help visitors browse."
              action={{ label: 'Add Category', onClick: openCreate }}
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((category) => (
                <div key={category.id} className="rounded-2xl border border-stone-200 bg-white p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="truncate font-serif text-lg text-stone-900">{category.name}</h2>
                      <p className="text-xs text-stone-400">/catalog?category={category.slug}</p>
                    </div>
                    <div className="flex shrink-0 gap-1">
                      <button
                        onClick={() => openEdit(category)}
                        className="rounded-lg p-2 text-stone-400 transition hover:bg-teal-50 hover:text-teal-700"
                        aria-label={`Edit ${category.name}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => {
                          if (category.product_count > 0) {
                            setReassignTarget(category);
                            setReassignTo('');
                          } else {
                            setDeleteTarget(category);
                          }
                        }}
                        className="rounded-lg p-2 text-stone-400 transition hover:bg-red-50 hover:text-red-600"
                        aria-label={`Delete ${category.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  {category.description && (
                    <p className="mt-2 line-clamp-2 text-sm text-stone-500">{category.description}</p>
                  )}
                  <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-stone-100 px-3 py-1 text-xs font-medium text-stone-600">
                    <Package className="h-3.5 w-3.5" aria-hidden />
                    {category.product_count} product{category.product_count === 1 ? '' : 's'}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <Modal open={creating || !!editing} onClose={closeForm} title={editing ? `Edit: ${editing.name}` : 'Add Category'}>
        <form onSubmit={handleSave} noValidate className="space-y-5">
          <Input
            id="category-name"
            label="Category Name"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <Input
            id="category-slug"
            label="Web Address (slug)"
            hint="Leave blank to generate from the name."
            value={form.slug}
            onChange={(e) => setForm({ ...form, slug: e.target.value })}
          />
          <Textarea
            id="category-desc"
            label="Description"
            rows={3}
            hint="Shown at the top of the filtered catalog page."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          {formError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
              {formError}
            </div>
          )}
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={closeForm}>Cancel</Button>
            <Button type="submit" loading={saving}>
              {editing ? 'Save Changes' : 'Create Category'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete category?"
        message={`Delete "${deleteTarget?.name}"? This cannot be undone.`}
        confirmLabel="Delete Category"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <Modal open={!!reassignTarget} onClose={() => setReassignTarget(null)} title={`Delete "${reassignTarget?.name}"`}>
        <div className="space-y-5">
          <div className="flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
            <FolderOpen className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" aria-hidden />
            <p className="text-sm text-amber-900">
              This category has {reassignTarget?.product_count} product{reassignTarget?.product_count === 1 ? '' : 's'}. Choose where
              they should go before deleting it.
            </p>
          </div>
          <div>
            <label htmlFor="reassign" className="mb-1.5 block text-sm font-medium text-stone-700">
              Move products to
            </label>
            <select
              id="reassign"
              value={reassignTo}
              onChange={(e) => setReassignTo(e.target.value)}
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-600/25"
            >
              <option value="">No category (uncategorized)</option>
              {otherCategories.map((category) => (
                <option key={category.id} value={category.id}>{category.name}</option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setReassignTarget(null)}>Cancel</Button>
            <Button variant="danger" loading={reassignBusy} onClick={handleReassignAndDelete}>
              Move &amp; Delete
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
