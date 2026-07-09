"use client";

import type { Category, Language, Product } from "@/lib/types";
import { t } from "@/lib/i18n";

type AdminProductTableProps = {
  products: Product[];
  categories: Category[];
  language: Language;
  currency: string;
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
  onToggleAvailable: (product: Product) => void;
  onMove: (product: Product, direction: "up" | "down") => void;
};

export function AdminProductTable({
  products,
  categories,
  language,
  currency,
  onEdit,
  onDelete,
  onToggleAvailable,
  onMove,
}: AdminProductTableProps) {
  const categoryMap = new Map(categories.map((category) => [category.id, category]));

  return (
    <div className="overflow-hidden rounded-[1.5rem] border border-stone-200 bg-white shadow-sm">
      <div className="hidden grid-cols-[1.5fr_1fr_120px_120px_170px] gap-3 border-b border-stone-200 bg-stone-50 px-4 py-3 text-xs font-black uppercase tracking-[0.12em] text-stone-500 lg:grid">
        <span>Product</span>
        <span>Category</span>
        <span>Price</span>
        <span>Status</span>
        <span>Actions</span>
      </div>
      <div className="divide-y divide-stone-100">
        {products.map((product) => {
          const category = categoryMap.get(product.categoryId);
          return (
            <article key={product.id} className="grid gap-3 px-4 py-4 lg:grid-cols-[1.5fr_1fr_120px_120px_170px] lg:items-center">
              <div>
                <h3 className="font-black text-brand-ink">{t(product.name, language)}</h3>
                <p className="mt-1 line-clamp-2 text-sm text-stone-500">{t(product.description, language)}</p>
              </div>
              <div className="text-sm font-bold text-stone-600">{category ? t(category.name, language) : "No category"}</div>
              <div className="font-black text-brand-amber">
                {product.price} {currency}
              </div>
              <button
                type="button"
                onClick={() => onToggleAvailable(product)}
                className={`w-fit rounded-full px-3 py-1 text-xs font-black ${
                  product.available ? "bg-emerald-100 text-emerald-700" : "bg-stone-200 text-stone-600"
                }`}
              >
                {product.available ? "Available" : "Unavailable"}
              </button>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => onMove(product, "up")} className="rounded-full bg-stone-100 px-3 py-2 text-sm font-bold text-stone-700">
                  ↑
                </button>
                <button type="button" onClick={() => onMove(product, "down")} className="rounded-full bg-stone-100 px-3 py-2 text-sm font-bold text-stone-700">
                  ↓
                </button>
                <button type="button" onClick={() => onEdit(product)} className="rounded-full bg-brand-ink px-3 py-2 text-sm font-bold text-white">
                  Edit
                </button>
                <button type="button" onClick={() => onDelete(product)} className="rounded-full bg-red-50 px-3 py-2 text-sm font-bold text-red-700">
                  Delete
                </button>
              </div>
            </article>
          );
        })}
        {!products.length ? <div className="px-4 py-10 text-center text-stone-500">No products found.</div> : null}
      </div>
    </div>
  );
}
