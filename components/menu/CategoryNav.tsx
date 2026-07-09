"use client";

import type { Category, Language } from "@/lib/types";
import { t } from "@/lib/i18n";

type CategoryNavProps = {
  categories: Category[];
  selectedCategoryId: string;
  onSelect: (categoryId: string) => void;
  language: Language;
};

export function CategoryNav({ categories, selectedCategoryId, onSelect, language }: CategoryNavProps) {
  const allLabel = language === "mk" ? "Сите" : "All";

  return (
    <nav className="sticky top-0 z-20 -mx-4 border-y border-brand-gold/20 bg-brand-cream/90 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
      <div className="mx-auto flex max-w-6xl gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => onSelect("all")}
          className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold transition ${
            selectedCategoryId === "all"
              ? "bg-brand-ink text-white shadow-soft"
              : "bg-white text-stone-700 ring-1 ring-brand-gold/20 hover:bg-brand-gold/15"
          }`}
        >
          {allLabel}
        </button>
        {categories.map((category) => (
          <button
            key={category.id}
            type="button"
            onClick={() => onSelect(category.id)}
            className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold transition ${
              selectedCategoryId === category.id
                ? "bg-brand-ink text-white shadow-soft"
                : "bg-white text-stone-700 ring-1 ring-brand-gold/20 hover:bg-brand-gold/15"
            }`}
          >
            {t(category.name, language)}
          </button>
        ))}
      </div>
    </nav>
  );
}
