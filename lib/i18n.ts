import type { Language, LocalizedText } from "@/lib/types";

export const languages: Language[] = ["mk", "en"];

export function t(value: LocalizedText, language: Language) {
  return value[language] || value.en || value.mk || "";
}

export function languageLabel(language: Language) {
  return language === "mk" ? "Македонски" : "English";
}

export function publicHref(language: Language) {
  return language === "mk" ? "/" : "/en";
}
