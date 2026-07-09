import type { Category, Language, Product } from "@/lib/types";
import { t } from "@/lib/i18n";

type ProductCardProps = {
  product: Product;
  category: Category;
  currency: string;
  language: Language;
};

export function ProductCard({ product, category, currency, language }: ProductCardProps) {
  const unavailable = !product.available;
  const productName = t(product.name, language);
  const description = t(product.description, language);
  const categoryName = t(category.name, language);

  return (
    <article
      className={`group flex h-full flex-col rounded-lg border border-brand-gold/20 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-gold/40 hover:shadow-soft sm:p-5 ${
        unavailable ? "opacity-65" : ""
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <h3 className="min-w-0 text-[1.02rem] font-black leading-snug text-brand-ink sm:text-lg">{productName}</h3>
        <div className="shrink-0 border-l border-brand-gold/20 pl-4 text-right">
          <p className="text-base font-black leading-none text-brand-amber sm:text-lg">{product.price}</p>
          <p className="mt-1 text-[0.68rem] font-bold uppercase tracking-[0.12em] text-stone-400">{currency}</p>
        </div>
      </div>

      <p className="mt-3 grow text-sm leading-6 text-stone-600">{description}</p>

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-stone-100 pt-3">
        <span className="rounded-md bg-brand-leaf/10 px-2.5 py-1 text-xs font-bold text-brand-leaf">{categoryName}</span>
        {unavailable ? (
          <span className="rounded-md bg-stone-200 px-2.5 py-1 text-xs font-bold text-stone-600">
            {language === "mk" ? "Недостапно" : "Unavailable"}
          </span>
        ) : null}
      </div>
    </article>
  );
}
