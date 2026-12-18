import { useEffect, useState } from 'react';
import { supabase, supabaseConfigured } from '@/lib/supabase';
import type { Product, Category } from '@/lib/types';

const PRODUCT_SELECT = `
  id, name, slug, sku, short_description, description, category_id, price, show_price,
  availability_status, status, is_featured, specifications, created_at, updated_at,
  categories ( id, name, slug ),
  product_images ( id, product_id, storage_path, alt_text, sort_order, is_primary, created_at )
`;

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

export function useProducts(options: { featuredOnly?: boolean; pageSize?: number } = {}) {
  const { featuredOnly = false, pageSize = 12 } = options;

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [initialLoaded, setInitialLoaded] = useState(false);

  const fetchPage = async (pageNum: number, append: boolean) => {
    setLoading(true);
    setError(null);

    if (!supabaseConfigured) {
      setProducts([]);
      setHasMore(false);
      setLoading(false);
      setInitialLoaded(true);
      return;
    }

    let query = supabase
      .from('products')
      .select(PRODUCT_SELECT)
      .eq('status', 'active')
      .order('created_at', { ascending: false })
      .range(pageNum * pageSize, (pageNum + 1) * pageSize - 1);

    if (featuredOnly) {
      query = query.eq('is_featured', true).limit(4);
    }

    const { data, error: fetchError } = await query;

    if (fetchError) {
      setError('Could not load products. Please try again.');
      setHasMore(false);
    } else {
      const mapped = (data ?? []).map(mapProduct);
      setProducts((prev) => (append ? [...prev, ...mapped] : mapped));
      setHasMore(!featuredOnly && (data ?? []).length === pageSize);
    }
    setLoading(false);
    setInitialLoaded(true);
  };

  useEffect(() => {
    fetchPage(0, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [featuredOnly]);

  const loadMore = () => {
    const next = page + 1;
    setPage(next);
    fetchPage(next, true);
  };

  return { products, loading, error, hasMore, loadMore, initialLoaded };
}

export function useProductBySlug(slug: string | undefined) {
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (!slug) {
        setNotFound(true);
        setLoading(false);
        return;
      }
      setLoading(true);
      setNotFound(false);
      if (!supabaseConfigured) {
        setNotFound(true);
        setLoading(false);
        return;
      }
      const { data, error } = await supabase
        .from('products')
        .select(PRODUCT_SELECT)
        .eq('slug', slug)
        .eq('status', 'active')
        .maybeSingle();

      if (cancelled) return;
      if (error || !data) {
        setNotFound(true);
      } else {
        setProduct(mapProduct(data));
      }
      setLoading(false);
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  return { product, loading, notFound };
}

export function useRelatedProducts(product: Product | null) {
  const [related, setRelated] = useState<Product[]>([]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (!product) {
        setRelated([]);
        return;
      }
      if (!supabaseConfigured) {
        setRelated([]);
        return;
      }
      let query = supabase
        .from('products')
        .select(PRODUCT_SELECT)
        .eq('status', 'active')
        .neq('id', product.id)
        .limit(4);

      if (product.category_id) {
        query = query.eq('category_id', product.category_id);
      } else {
        query = query.eq('is_featured', true);
      }

      const { data } = await query!;
      if (!cancelled) {
        let mapped = (data ?? []).map(mapProduct);
        if (mapped.length < 2 && product.category_id) {
          const { data: fallback } = await supabase!
            .from('products')
            .select(PRODUCT_SELECT)
            .eq('status', 'active')
            .neq('id', product.id)
            .limit(4);
          mapped = (fallback ?? []).map(mapProduct);
        }
        setRelated(mapped);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [product?.id, product?.category_id]);

  return related;
}

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (!supabaseConfigured) {
        setCategories([]);
        setLoading(false);
        return;
      }
      const { data } = await supabase
        .from('categories')
        .select('*')
        .order('name');
      if (!cancelled) {
        setCategories(data ?? []);
        setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return { categories, loading };
}
