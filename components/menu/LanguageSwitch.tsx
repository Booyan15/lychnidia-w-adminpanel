import Link from "next/link";
import type { Language } from "@/lib/types";
import { languageLabel, publicHref } from "@/lib/i18n";

type LanguageSwitchProps = {
  language: Language;
};

export function LanguageSwitch({ language }: LanguageSwitchProps) {
  const otherLanguage: Language = language === "mk" ? "en" : "mk";

  return (
    <div className="inline-flex rounded-full border border-white/30 bg-white/15 p-1 text-sm font-semibold text-white backdrop-blur">
      <Link
        href={publicHref(language)}
        className="rounded-full bg-white px-3 py-2 text-brand-ink shadow-sm"
      >
        {languageLabel(language)}
      </Link>
      <Link href={publicHref(otherLanguage)} className="rounded-full px-3 py-2 text-white/85 transition hover:text-white">
        {languageLabel(otherLanguage)}
      </Link>
    </div>
  );
}
