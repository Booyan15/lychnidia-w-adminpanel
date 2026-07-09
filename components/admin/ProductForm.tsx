"use client";

import { useEffect, useState } from "react";
import type { Category, Product, ProductInput } from "@/lib/types";

type ProductFormProps = {
  product: Product | null;
  categories: Category[];
  defaultCategoryId: string;
  onCancel: () => void;
  onSave: (input: ProductInput, productId?: string) => Promise<void>;
};

export function ProductForm({ product, categories, defaultCategoryId, onCancel, onSave }: ProductFormProps) {
  const [nameMk, setNameMk] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [descriptionMk, setDescriptionMk] = useState("");
  const [descriptionEn, setDescriptionEn] = useState("");
  const [price, setPrice] = useState("");
  const [categoryId, setCategoryId] = useState(defaultCategoryId);
  const [available, setAvailable] = useState(true);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setNameMk(product?.name.mk || "");
    setNameEn(product?.name.en || "");
    setDescriptionMk(product?.description.mk || "");
    setDescriptionEn(product?.description.en || "");
    setPrice(product?.price || "");
    setCategoryId(product?.categoryId || defaultCategoryId);
    setAvailable(product?.available ?? true);
    setMessage("");
  }, [defaultCategoryId, product]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const mk = nameMk.trim();
    const en = nameEn.trim();
    const cleanPrice = price.trim();
    if (!mk && !en) {
      setMessage("Product name is required.");
      return;
    }
    if (!categoryId) {
      setMessage("Category is required.");
      return;
    }
    if (!/^\d+([.,]\d+)?$/.test(cleanPrice)) {
      setMessage("Price must be a number.");
      return;
    }

    setSaving(true);
    setMessage("");
    await onSave(
      {
        name: { mk: mk || en, en: en || mk },
        description: { mk: descriptionMk.trim(), en: descriptionEn.trim() },
        price: cleanPrice,
        categoryId,
        available,
      },
      product?.id,
    ).catch((error: Error) => {
      setMessage(error.message);
    });
    setSaving(false);
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-brand-ink/60 p-3 backdrop-blur-sm">
      <form onSubmit={submit} className="max-h-[calc(100vh-24px)] w-full max-w-3xl overflow-auto rounded-[2rem] bg-white p-5 shadow-soft">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-2xl font-black text-brand-ink">{product ? "Edit product" : "Add product"}</h2>
          <button type="button" onClick={onCancel} className="rounded-full bg-stone-100 px-3 py-2 font-bold text-stone-700">
            Close
          </button>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <label>
            <span className="mb-1 block text-sm font-bold text-stone-600">Name MK</span>
            <input value={nameMk} onChange={(event) => setNameMk(event.target.value)} className="w-full rounded-2xl border-stone-200" />
          </label>
          <label>
            <span className="mb-1 block text-sm font-bold text-stone-600">Name EN</span>
            <input value={nameEn} onChange={(event) => setNameEn(event.target.value)} className="w-full rounded-2xl border-stone-200" />
          </label>
          <label>
            <span className="mb-1 block text-sm font-bold text-stone-600">Price</span>
            <input value={price} onChange={(event) => setPrice(event.target.value)} inputMode="decimal" className="w-full rounded-2xl border-stone-200" />
          </label>
          <label>
            <span className="mb-1 block text-sm font-bold text-stone-600">Category</span>
            <select value={categoryId} onChange={(event) => setCategoryId(event.target.value)} className="w-full rounded-2xl border-stone-200">
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name.mk} / {category.name.en}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span className="mb-1 block text-sm font-bold text-stone-600">Description MK</span>
            <textarea value={descriptionMk} onChange={(event) => setDescriptionMk(event.target.value)} rows={4} className="w-full rounded-2xl border-stone-200" />
          </label>
          <label>
            <span className="mb-1 block text-sm font-bold text-stone-600">Description EN</span>
            <textarea value={descriptionEn} onChange={(event) => setDescriptionEn(event.target.value)} rows={4} className="w-full rounded-2xl border-stone-200" />
          </label>
        </div>

        <label className="mt-4 inline-flex items-center gap-3 rounded-2xl bg-stone-50 px-4 py-3 font-bold text-stone-700">
          <input checked={available} onChange={(event) => setAvailable(event.target.checked)} type="checkbox" className="rounded border-stone-300 text-brand-amber focus:ring-brand-gold" />
          Available
        </label>

        {message ? <p className="mt-3 text-sm font-bold text-red-700">{message}</p> : null}

        <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button type="button" onClick={onCancel} className="rounded-2xl bg-stone-100 px-5 py-3 font-black text-stone-700">
            Cancel
          </button>
          <button type="submit" disabled={saving} className="rounded-2xl bg-brand-ink px-5 py-3 font-black text-white transition hover:bg-brand-amber disabled:opacity-60">
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
      </form>
    </div>
  );
}
