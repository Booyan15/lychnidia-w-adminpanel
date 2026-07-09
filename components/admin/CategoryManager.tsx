"use client";

import { useEffect, useState } from "react";
import type { Category, CategoryInput } from "@/lib/types";

type CategoryManagerProps = {
  categories: Category[];
  onCreate: (input: CategoryInput) => Promise<void>;
  onUpdate: (categoryId: string, input: CategoryInput) => Promise<void>;
  onDelete: (category: Category) => void;
  onMove: (category: Category, direction: "up" | "down") => void;
};

type Draft = {
  nameMk: string;
  nameEn: string;
  image: string;
};

export function CategoryManager({ categories, onCreate, onUpdate, onDelete, onMove }: CategoryManagerProps) {
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [newDraft, setNewDraft] = useState<Draft>({ nameMk: "", nameEn: "", image: "" });
  const [message, setMessage] = useState("");

  useEffect(() => {
    setDrafts(
      Object.fromEntries(
        categories.map((category) => [
          category.id,
          {
            nameMk: category.name.mk,
            nameEn: category.name.en,
            image: category.image,
          },
        ]),
      ),
    );
  }, [categories]);

  function updateDraft(categoryId: string, field: keyof Draft, value: string) {
    setDrafts((current) => ({
      ...current,
      [categoryId]: {
        ...current[categoryId],
        [field]: value,
      },
    }));
  }

  async function saveCategory(category: Category) {
    const draft = drafts[category.id];
    if (!draft || (!draft.nameMk.trim() && !draft.nameEn.trim())) {
      setMessage("Category name is required.");
      return;
    }
    setMessage("");
    await onUpdate(category.id, {
      name: {
        mk: draft.nameMk.trim() || draft.nameEn.trim(),
        en: draft.nameEn.trim() || draft.nameMk.trim(),
      },
      image: draft.image.trim(),
    });
  }

  async function createCategory(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!newDraft.nameMk.trim() && !newDraft.nameEn.trim()) {
      setMessage("Category name is required.");
      return;
    }
    setMessage("");
    await onCreate({
      name: {
        mk: newDraft.nameMk.trim() || newDraft.nameEn.trim(),
        en: newDraft.nameEn.trim() || newDraft.nameMk.trim(),
      },
      image: newDraft.image.trim(),
    });
    setNewDraft({ nameMk: "", nameEn: "", image: "" });
  }

  return (
    <section className="rounded-[2rem] border border-brand-gold/20 bg-white p-4 shadow-soft">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-amber">Categories</p>
          <h2 className="text-2xl font-black text-brand-ink">Manage categories</h2>
        </div>
      </div>

      <form onSubmit={createCategory} className="mt-5 grid gap-3 rounded-3xl bg-stone-50 p-3 lg:grid-cols-[1fr_1fr_1.2fr_auto]">
        <input
          value={newDraft.nameMk}
          onChange={(event) => setNewDraft((current) => ({ ...current, nameMk: event.target.value }))}
          placeholder="New category MK"
          className="rounded-2xl border-stone-200"
        />
        <input
          value={newDraft.nameEn}
          onChange={(event) => setNewDraft((current) => ({ ...current, nameEn: event.target.value }))}
          placeholder="New category EN"
          className="rounded-2xl border-stone-200"
        />
        <input
          value={newDraft.image}
          onChange={(event) => setNewDraft((current) => ({ ...current, image: event.target.value }))}
          placeholder="/images/category.jpg"
          className="rounded-2xl border-stone-200"
        />
        <button type="submit" className="rounded-2xl bg-brand-ink px-4 py-3 font-black text-white">
          Add
        </button>
      </form>

      {message ? <p className="mt-3 text-sm font-bold text-red-700">{message}</p> : null}

      <div className="mt-5 space-y-3">
        {categories.map((category) => {
          const draft = drafts[category.id] || { nameMk: "", nameEn: "", image: "" };
          return (
            <div key={category.id} className="grid gap-3 rounded-3xl border border-stone-200 p-3 lg:grid-cols-[1fr_1fr_1.2fr_auto] lg:items-center">
              <input value={draft.nameMk} onChange={(event) => updateDraft(category.id, "nameMk", event.target.value)} className="rounded-2xl border-stone-200" />
              <input value={draft.nameEn} onChange={(event) => updateDraft(category.id, "nameEn", event.target.value)} className="rounded-2xl border-stone-200" />
              <input value={draft.image} onChange={(event) => updateDraft(category.id, "image", event.target.value)} className="rounded-2xl border-stone-200" />
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => onMove(category, "up")} className="rounded-full bg-stone-100 px-3 py-2 font-bold text-stone-700">
                  ↑
                </button>
                <button type="button" onClick={() => onMove(category, "down")} className="rounded-full bg-stone-100 px-3 py-2 font-bold text-stone-700">
                  ↓
                </button>
                <button type="button" onClick={() => saveCategory(category)} className="rounded-full bg-brand-ink px-3 py-2 font-bold text-white">
                  Save
                </button>
                <button type="button" onClick={() => onDelete(category)} className="rounded-full bg-red-50 px-3 py-2 font-bold text-red-700">
                  Delete
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
