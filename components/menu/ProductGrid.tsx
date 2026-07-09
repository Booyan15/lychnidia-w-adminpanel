import type { Category, Language, Product } from "@/lib/types";
import { t } from "@/lib/i18n";
import { ProductCard } from "@/components/menu/ProductCard";

type ProductGridProps = {
  categories: Category[];
  products: Product[];
  currency: string;
  language: Language;
};

export function ProductGrid({ categories, products, currency, language }: ProductGridProps) {
  const categoryMap = new Map(categories.map((category) => [category.id, category]));
  const emptyLabel = language === "mk" ? "Нема производи за овој избор." : "No products match this selection.";

  if (!products.length) {
    return (
      <div className="rounded-3xl border border-dashed border-brand-gold/40 bg-white/70 p-8 text-center text-stone-600">
        {emptyLabel}
      </div>
    );
  }

  return (
    <div className="space-y-9">
      {categories.map((category) => {
        const categoryProducts = products.filter((product) => product.categoryId === category.id);
        if (!categoryProducts.length) {
          return null;
        }

        return (
          <section key={category.id} id={category.slug} className="scroll-mt-24">
            <div className="mb-4 flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-amber">
                  {language === "mk" ? "Категорија" : "Category"}
                </p>
                <h2 className="text-2xl font-black text-brand-ink">{t(category.name, language)}</h2>
              </div>
              <span className="rounded-full bg-white px-3 py-1 text-sm font-bold text-stone-500 shadow-sm">
                {categoryProducts.length}
              </span>
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
              {categoryProducts.map((product) => {
                const productCategory = categoryMap.get(product.categoryId) || category;
                return (
                  <ProductCard
                    key={product.id}
                    product={product}
                    category={productCategory}
                    currency={currency}
                    language={language}
                  />
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
