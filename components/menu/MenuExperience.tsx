"use client";

import { useMemo, useState } from "react";
import type { Language, MenuData, Product } from "@/lib/types";
import { t } from "@/lib/i18n";
import { CategoryNav } from "@/components/menu/CategoryNav";
import { ProductGrid } from "@/components/menu/ProductGrid";
import { SearchBar } from "@/components/menu/SearchBar";

type MenuExperienceProps = {
  menu: MenuData;
  language: Language;
};

export function MenuExperience({ menu, language }: MenuExperienceProps) {
  const [query, setQuery] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState("all");

  const visibleProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return menu.products.filter((product) => {
      const category = menu.categories.find((item) => item.id === product.categoryId);
      const matchesCategory = selectedCategoryId === "all" || product.categoryId === selectedCategoryId;
      if (!matchesCategory) {
        return false;
      }
      if (!normalizedQuery) {
        return true;
      }
      const searchable = [
        product.name.mk,
        product.name.en,
        product.description.mk,
        product.description.en,
        category ? t(category.name, language) : "",
      ]
        .join(" ")
        .toLowerCase();
      return searchable.includes(normalizedQuery);
    });
  }, [language, menu.categories, menu.products, query, selectedCategoryId]);

  const categoriesWithMatches = useMemo(() => {
    const matchingCategoryIds = new Set(visibleProducts.map((product: Product) => product.categoryId));
    return menu.categories.filter((category) => matchingCategoryIds.has(category.id));
  }, [menu.categories, visibleProducts]);

  const copy =
    language === "mk"
      ? {
          search: "Пребарај јадења, пијалоци, состојки...",
          helper: "Изберете категорија или пребарајте низ целото мени.",
        }
      : {
          search: "Search dishes, drinks, ingredients...",
          helper: "Choose a category or search the full menu.",
        };

  return (
    <>
      <CategoryNav
        categories={menu.categories}
        selectedCategoryId={selectedCategoryId}
        onSelect={setSelectedCategoryId}
        language={language}
      />
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-7 rounded-[2rem] border border-brand-gold/20 bg-white/75 p-4 shadow-soft backdrop-blur sm:p-5">
          <SearchBar value={query} onChange={setQuery} placeholder={copy.search} />
          <p className="mt-3 text-sm text-stone-500">{copy.helper}</p>
        </div>
        <ProductGrid
          categories={categoriesWithMatches}
          products={visibleProducts}
          currency={menu.currency}
          language={language}
        />
      </main>
    </>
  );
}
