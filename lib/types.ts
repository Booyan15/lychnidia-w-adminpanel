export type Language = "mk" | "en";

export type LocalizedText = {
  mk: string;
  en: string;
};

export type Category = {
  id: string;
  name: LocalizedText;
  slug: string;
  image: string;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
};

export type Product = {
  id: string;
  name: LocalizedText;
  description: LocalizedText;
  price: string;
  categoryId: string;
  image: string;
  available: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
};

export type MenuData = {
  version: number;
  currency: string;
  languages: Language[];
  categories: Category[];
  products: Product[];
};

export type ProductInput = {
  name: LocalizedText;
  description: LocalizedText;
  price: string;
  categoryId: string;
  image?: string;
  available: boolean;
};

export type CategoryInput = {
  name: LocalizedText;
  image?: string;
};
