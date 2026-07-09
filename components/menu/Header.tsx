import Image from "next/image";
import type { Language } from "@/lib/types";
import { LanguageSwitch } from "@/components/menu/LanguageSwitch";

type HeaderProps = {
  language: Language;
  totalProducts: number;
};

export function Header({ language, totalProducts }: HeaderProps) {
  const copy =
    language === "mk"
      ? {
          eyebrow: "Ресторан Лихнидија",
          title: "Дигитално мени",
          description: "Истражете ја понудата по категории, пребарајте омилено јадење или пијалак и проверете достапност.",
          count: `${totalProducts} производи`,
        }
      : {
          eyebrow: "Restaurant Lychnidia",
          title: "Digital menu",
          description: "Browse by category, search dishes or drinks, and check availability from one polished menu.",
          count: `${totalProducts} items`,
        };

  return (
    <header className="relative isolate overflow-hidden bg-brand-ink text-white">
      <Image
        src="/images/back.jpg"
        alt=""
        fill
        priority
        sizes="100vw"
        className="absolute inset-0 -z-20 object-cover opacity-55"
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-brand-ink via-brand-ink/80 to-brand-wine/75" />
      <div className="mx-auto flex min-h-[360px] max-w-6xl flex-col justify-between px-4 py-5 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <Image src="/images/temno.png" alt="Lychnidia" width={64} height={64} className="h-16 w-16 rounded-full bg-white/90 object-contain p-1 shadow-soft" />
          <LanguageSwitch language={language} />
        </div>

        <div className="max-w-2xl pb-8 pt-12">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-brand-gold">{copy.eyebrow}</p>
          <h1 className="mt-3 text-5xl font-black leading-none sm:text-6xl">{copy.title}</h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-white/82 sm:text-lg">{copy.description}</p>
          <div className="mt-7 inline-flex rounded-full bg-white/15 px-4 py-2 text-sm font-bold text-white ring-1 ring-white/20 backdrop-blur">
            {copy.count}
          </div>
        </div>
      </div>
    </header>
  );
}
