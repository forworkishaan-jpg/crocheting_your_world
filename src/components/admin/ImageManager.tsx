import { useCallback, useRef, useState } from 'react';
import { UploadCloud, Trash2, Star, Loader2, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { publicImageUrl } from '@/lib/supabase';
import type { ProductImage } from '@/lib/types';

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/avif']);
const MAX_SIZE = 5 * 1024 * 1024;

interface ImageManagerProps {
  productId: string;
  images: ProductImage[];
  onChange: (images: ProductImage[]) => void;
}

interface UploadingItem {
  tempId: string;
  fileName: string;
  progress: number;
}

export function ImageManager({ productId, images, onChange }: ImageManagerProps) {
  const [uploading, setUploading] = useState<UploadingItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const sorted = [...images].sort((a, b) => {
    if (a.is_primary !== b.is_primary) return a.is_primary ? -1 : 1;
    return a.sort_order - b.sort_order;
  });

  const uploadFiles = useCallback(
    async (files: FileList) => {
      setError(null);
      const valid: File[] = [];
      for (const file of Array.from(files)) {
        if (!ALLOWED_TYPES.has(file.type.toLowerCase())) {
          setError(`"${file.name}" is not a supported image type. Use JPEG, PNG, WebP or AVIF.`);
          continue;
        }
        if (file.size > MAX_SIZE) {
          setError(`"${file.name}" is too large. Maximum file size is 5 MB.`);
          continue;
        }
        valid.push(file);
      }
      if (valid.length === 0) return;

      const tempId = `uploading-${Date.now()}`;
      setUploading((prev) => [
        ...prev,
        ...valid.map((f, i) => ({ tempId: `${tempId}-${i}`, fileName: f.name, progress: 0 })),
      ]);

      const baseOrder = images.length;
      let primaryExists = images.some((img) => img.is_primary);
      const newRows: ProductImage[] = [];

      for (let i = 0; i < valid.length; i++) {
        const file = valid[i];
        const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
        const uniqueName = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
        const storagePath = `${productId}/${uniqueName}`;

        const { error: uploadError } = await supabase.storage
          .from('product-images')
          .upload(storagePath, file, {
            contentType: file.type,
            cacheControl: '3600',
          });

        setUploading((prev) =>
          prev.map((u) => ({ ...u, progress: 100 })),
        );

        if (uploadError) {
          setError(`Could not upload "${file.name}". ${uploadError.message}`);
          continue;
        }

        const isFirstEver = !primaryExists && newRows.length === 0 && images.length === 0;
        const isPrimary = isFirstEver || (!primaryExists && newRows.length === 0 && i === 0 && !images.some((img) => img.is_primary));
        if (isPrimary) primaryExists = true;

        newRows.push({
          id: `new-${storagePath}`,
          product_id: productId,
          storage_path: storagePath,
          alt_text: file.name.replace(/\.[^.]+$/, ''),
          sort_order: baseOrder + newRows.length,
          is_primary: isPrimary,
          created_at: new Date().toISOString(),
        });
      }

      setUploading((prev) => prev.filter((u) => !u.tempId.startsWith(tempId)));

      if (newRows.length > 0) {
        const payload = newRows.map((row) => ({
          product_id: row.product_id,
          storage_path: row.storage_path,
          alt_text: row.alt_text,
          sort_order: row.sort_order,
          is_primary: row.is_primary,
        }));
        const { data, error: insertError } = await supabase
          .from('product_images')
          .insert(payload)
          .select('*');
        if (insertError) {
          setError(`Images uploaded but could not be linked: ${insertError.message}`);
          return;
        }
        onChange([...images, ...(data ?? [])]);
      }
    },
    [productId, images, onChange],
  );

  const removeImage = async (image: ProductImage) => {
    setError(null);
    const { error: storageError } = await supabase.storage
      .from('product-images')
      .remove([image.storage_path]);
    if (storageError) {
      setError(`Could not delete the image file: ${storageError.message}`);
      return;
    }
    const { error: dbError } = await supabase
      .from('product_images')
      .delete()
      .eq('id', image.id);
    if (dbError) {
      setError(`Could not remove the image record: ${dbError.message}`);
      return;
    }
    const remaining = images.filter((img) => img.id !== image.id);
    if (image.is_primary && remaining.length > 0) {
      const next = remaining[0];
      await supabase.from('product_images').update({ is_primary: true }).eq('id', next.id);
      onChange(
        remaining.map((img) => (img.id === next.id ? { ...img, is_primary: true } : img)),
      );
    } else {
      onChange(remaining);
    }
  };

  const setPrimary = async (image: ProductImage) => {
    setError(null);
    const updates = images.map((img) =>
      img.id === image.id ? { ...img, is_primary: true } : { ...img, is_primary: false },
    );
    onChange(updates);
    await supabase.from('product_images').update({ is_primary: false }).eq('product_id', productId).neq('id', image.id);
    await supabase.from('product_images').update({ is_primary: true }).eq('id', image.id);
  };

  const move = async (image: ProductImage, direction: -1 | 1) => {
    const ordered = sorted;
    const index = ordered.findIndex((img) => img.id === image.id);
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= ordered.length) return;

    const reordered = [...ordered];
    [reordered[index], reordered[targetIndex]] = [reordered[targetIndex], reordered[index]];
    const withOrder = reordered.map((img, i) => ({ ...img, sort_order: i }));
    onChange(withOrder);

    for (const [i, img] of withOrder.entries()) {
      await supabase.from('product_images').update({ sort_order: i }).eq('id', img.id);
    }
  };

  const totalBusy = uploading.length > 0;

  return (
    <div>
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-stone-700">
          Product Images
          <span className="ml-2 text-xs font-normal text-stone-400">
            {images.length} image{images.length === 1 ? '' : 's'} · JPEG, PNG, WebP or AVIF · max 5 MB
          </span>
        </p>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={totalBusy}
          className="inline-flex items-center gap-2 rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-xs font-medium text-stone-700 transition hover:bg-stone-50 disabled:opacity-60"
        >
          {totalBusy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <UploadCloud className="h-4 w-4" aria-hidden />}
          Add Images
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/jpg,image/png,image/webp,image/avif"
          multiple
          className="hidden"
          onChange={(e) => {
            if (e.target.files && e.target.files.length > 0) {
              uploadFiles(e.target.files);
            }
            e.target.value = '';
          }}
        />
      </div>

      {error && (
        <div className="mt-3 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700" role="alert">
          {error}
        </div>
      )}

      {sorted.length === 0 && uploading.length === 0 ? (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="mt-4 flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-stone-300 bg-stone-50 py-10 text-stone-400 transition hover:border-teal-600 hover:text-teal-700"
        >
          <UploadCloud className="h-8 w-8" strokeWidth={1.4} aria-hidden />
          <span className="text-sm font-medium">Click to upload product images</span>
          <span className="text-xs">The first image becomes the main photo</span>
        </button>
      ) : (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {sorted.map((image, index) => (
            <div key={image.id} className="group relative overflow-hidden rounded-xl border border-stone-200 bg-white">
              <div className="aspect-square bg-stone-100">
                <img
                  src={publicImageUrl(image.storage_path) ?? ''}
                  alt={image.alt_text || 'Product image'}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
              {image.is_primary && (
                <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-teal-800 px-2 py-0.5 text-[10px] font-medium text-white">
                  <Star className="h-2.5 w-2.5 fill-current" aria-hidden />
                  Main
                </span>
              )}
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-1 bg-gradient-to-t from-stone-900/70 to-transparent p-2 opacity-0 transition group-hover:opacity-100">
                <div className="flex gap-1">
                  {index > 0 && (
                    <button
                      type="button"
                      onClick={() => move(image, -1)}
                      className="rounded bg-white/90 px-1.5 py-0.5 text-[10px] font-medium text-stone-700 hover:bg-white"
                      aria-label="Move image earlier"
                    >
                      ←
                    </button>
                  )}
                  {index < sorted.length - 1 && (
                    <button
                      type="button"
                      onClick={() => move(image, 1)}
                      className="rounded bg-white/90 px-1.5 py-0.5 text-[10px] font-medium text-stone-700 hover:bg-white"
                      aria-label="Move image later"
                    >
                      →
                    </button>
                  )}
                </div>
                <div className="flex gap-1">
                  {!image.is_primary && (
                    <button
                      type="button"
                      onClick={() => setPrimary(image)}
                      className="rounded bg-white/90 p-1 text-stone-600 hover:bg-white"
                      aria-label="Set as main image"
                    >
                      <Star className="h-3 w-3" aria-hidden />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => removeImage(image)}
                    className="rounded bg-white/90 p-1 text-red-600 hover:bg-white"
                    aria-label="Delete image"
                  >
                    <Trash2 className="h-3 w-3" aria-hidden />
                  </button>
                </div>
              </div>
            </div>
          ))}

          {uploading.map((item) => (
            <div key={item.tempId} className="flex aspect-square items-center justify-center rounded-xl border border-dashed border-stone-300 bg-stone-50">
              <div className="flex flex-col items-center gap-2 px-3 text-center">
                <Loader2 className="h-5 w-5 animate-spin text-teal-700" aria-hidden />
                <p className="w-full truncate text-[10px] text-stone-500">{item.fileName}</p>
                <div className="h-1 w-full overflow-hidden rounded-full bg-stone-200">
                  <div className="h-full rounded-full bg-teal-700 transition-all" style={{ width: `${item.progress}%` }} />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function ImageManagerSummary({ images }: { images: ProductImage[] }) {
  if (images.length === 0) return <span className="text-xs text-stone-400">No images</span>;
  return (
    <span className="inline-flex items-center gap-1 text-xs text-stone-500">
      <X className="hidden" aria-hidden />
      {images.length} image{images.length === 1 ? '' : 's'}
    </span>
  );
}
