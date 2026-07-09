import { Prisma, type Category as DbCategory, type Product as DbProduct } from "@prisma/client";
import fs from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/prisma";
import type { Category, CategoryInput, Language, LocalizedText, MenuData, Product, ProductInput } from "@/lib/types";

const FALLBACK_DATA_PATH = path.join(process.cwd(), "data", "menu.json");
const LANGUAGES: Language[] = ["mk", "en"];
const DEFAULT_CURRENCY = "ден.";

class MenuValidationError extends Error {
  status = 400;
}

export class MenuSetupError extends Error {
  status = 503;
}

function hasDatabase() {
  return Boolean(process.env.DATABASE_URL?.trim());
}

function isMissingDatabaseTableError(error: unknown) {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    return error.code === "P2021" || error.code === "P2022";
  }

  const message = error instanceof Error ? error.message : String(error);
  return /table .* does not exist|public\."?Category"?|public\.Category|public\."?Product"?|public\.Product/i.test(message);
}

export function isMenuSetupError(error: unknown): error is MenuSetupError {
  return error instanceof MenuSetupError;
}

function databaseMissingMessage() {
  return "DATABASE_URL is not configured. Copy .env.example to .env.local, fill DATABASE_URL, then run npm run db:setup.";
}

function tablesMissingMessage() {
  return "Database tables are not set up yet. Run npm run db:push and npm run db:seed, or run npm run db:setup for a clean local setup.";
}

function nowIso() {
  return new Date().toISOString();
}

function safeText(value: unknown, fallback = "") {
  if (value === null || value === undefined) {
    return fallback;
  }
  return String(value);
}

function normalizeLocalized(value: unknown, fallback?: Partial<LocalizedText>): LocalizedText {
  if (typeof value === "string") {
    return { mk: value, en: value };
  }

  const record = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  const mk = safeText(record.mk, fallback?.mk || fallback?.en || "");
  const en = safeText(record.en, fallback?.en || fallback?.mk || "");
  return {
    mk: mk || en,
    en: en || mk,
  };
}

function normalizeCategory(category: Category): Category {
  return {
    ...category,
    name: normalizeLocalized(category.name),
    image: category.image || "",
  };
}

function normalizeProduct(product: Product): Product {
  return {
    ...product,
    name: normalizeLocalized(product.name),
    description: normalizeLocalized(product.description),
    price: safeText(product.price),
    image: product.image || "",
    available: product.available !== false,
  };
}

function sortMenu(menu: MenuData): MenuData {
  return {
    ...menu,
    categories: menu.categories.map(normalizeCategory).sort((a, b) => a.sortOrder - b.sortOrder),
    products: menu.products.map(normalizeProduct).sort((a, b) => {
      if (a.categoryId === b.categoryId) {
        return a.sortOrder - b.sortOrder;
      }
      return a.categoryId.localeCompare(b.categoryId);
    }),
  };
}

function toCategory(category: DbCategory): Category {
  return {
    id: category.id,
    name: normalizeLocalized(category.name),
    slug: category.slug,
    image: category.image || "",
    sortOrder: category.sortOrder,
    createdAt: category.createdAt.toISOString(),
    updatedAt: category.updatedAt.toISOString(),
  };
}

function toProduct(product: DbProduct): Product {
  return {
    id: product.id,
    name: normalizeLocalized(product.name),
    description: normalizeLocalized(product.description),
    price: product.price,
    categoryId: product.categoryId,
    image: product.image || "",
    available: product.available,
    sortOrder: product.sortOrder,
    createdAt: product.createdAt.toISOString(),
    updatedAt: product.updatedAt.toISOString(),
  };
}

async function writeJsonMenu(menu: MenuData) {
  await fs.writeFile(FALLBACK_DATA_PATH, `${JSON.stringify(sortMenu(menu), null, 2)}\n`);
}

async function readDbMenu(): Promise<MenuData> {
  let categories: DbCategory[];
  let products: DbProduct[];

  try {
    [categories, products] = await Promise.all([
      prisma.category.findMany({ orderBy: [{ sortOrder: "asc" }] }),
      prisma.product.findMany({ orderBy: [{ categoryId: "asc" }, { sortOrder: "asc" }] }),
    ]);
  } catch (error) {
    if (isMissingDatabaseTableError(error)) {
      throw new MenuSetupError(tablesMissingMessage());
    }
    throw error;
  }

  return sortMenu({
    version: 1,
    currency: DEFAULT_CURRENCY,
    languages: LANGUAGES,
    categories: categories.map(toCategory),
    products: products.map(toProduct),
  });
}

export async function getMenuData(): Promise<MenuData> {
  if (!hasDatabase()) {
    throw new MenuSetupError(databaseMissingMessage());
  }
  return readDbMenu();
}

function assertLocalizedName(name: unknown, field: string): LocalizedText {
  const normalized = normalizeLocalized(name);
  if (!normalized.mk.trim() && !normalized.en.trim()) {
    throw new MenuValidationError(`${field} is required.`);
  }
  return {
    mk: normalized.mk.trim() || normalized.en.trim(),
    en: normalized.en.trim() || normalized.mk.trim(),
  };
}

function assertPrice(price: unknown) {
  const value = safeText(price).trim();
  if (!value) {
    throw new MenuValidationError("Price is required.");
  }
  if (!/^\d+([.,]\d+)?$/.test(value)) {
    throw new MenuValidationError("Price must be a number.");
  }
  return value;
}

function slugify(value: string, fallback: string) {
  const slug = value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || fallback;
}

function uniqueSlug(base: string, categories: Category[], excludedId?: string) {
  let slug = base;
  let suffix = 2;
  while (categories.some((category) => category.slug === slug && category.id !== excludedId)) {
    slug = `${base}-${suffix}`;
    suffix += 1;
  }
  return slug;
}

function fallbackDescription(category: Category): LocalizedText {
  return {
    mk: category.name.mk || category.name.en || "Производ",
    en: category.name.en || category.name.mk || "Menu item",
  };
}

function cleanProductInput(input: Partial<ProductInput>, category: Category): ProductInput {
  const name = assertLocalizedName(input.name, "Product name");
  const fallback = fallbackDescription(category);
  const description = normalizeLocalized(input.description, fallback);
  return {
    name,
    description: {
      mk: description.mk.trim() || fallback.mk,
      en: description.en.trim() || fallback.en,
    },
    price: assertPrice(input.price),
    categoryId: safeText(input.categoryId).trim(),
    image: "",
    available: input.available !== false,
  };
}

function cleanCategoryInput(input: Partial<CategoryInput>): CategoryInput {
  return {
    name: assertLocalizedName(input.name, "Category name"),
    image: safeText(input.image).trim(),
  };
}

function nextSortOrder(products: Product[], categoryId: string) {
  return products
    .filter((product) => product.categoryId === categoryId)
    .reduce((highest, product) => Math.max(highest, product.sortOrder), -1) + 1;
}

export async function createProduct(input: Partial<ProductInput>) {
  const menu = await getMenuData();
  const categoryId = safeText(input.categoryId).trim();
  const category = menu.categories.find((item) => item.id === categoryId);
  if (!category) {
    throw new MenuValidationError("Category is required.");
  }
  const productInput = cleanProductInput(input, category);

  if (hasDatabase()) {
    await prisma.product.create({
      data: {
        name: productInput.name as unknown as Prisma.InputJsonValue,
        description: productInput.description as unknown as Prisma.InputJsonValue,
        price: productInput.price,
        categoryId: productInput.categoryId,
        image: productInput.image || null,
        available: productInput.available,
        sortOrder: nextSortOrder(menu.products, productInput.categoryId),
      },
    });
    return getMenuData();
  }

  const timestamp = nowIso();
  menu.products.push({
    id: `product-${randomUUID()}`,
    ...productInput,
    image: productInput.image || "",
    sortOrder: nextSortOrder(menu.products, productInput.categoryId),
    createdAt: timestamp,
    updatedAt: timestamp,
  });
  await writeJsonMenu(menu);
  return getMenuData();
}

export async function updateProduct(id: string, input: Partial<ProductInput>) {
  const menu = await getMenuData();
  const existing = menu.products.find((product) => product.id === id);
  if (!existing) {
    throw new MenuValidationError("Product not found.");
  }
  const categoryId = safeText(input.categoryId || existing.categoryId).trim();
  const category = menu.categories.find((item) => item.id === categoryId);
  if (!category) {
    throw new MenuValidationError("Category is required.");
  }
  const productInput = cleanProductInput({ ...existing, ...input, categoryId }, category);
  const categoryChanged = existing.categoryId !== productInput.categoryId;

  if (hasDatabase()) {
    await prisma.product.update({
      where: { id },
      data: {
        name: productInput.name as unknown as Prisma.InputJsonValue,
        description: productInput.description as unknown as Prisma.InputJsonValue,
        price: productInput.price,
        categoryId: productInput.categoryId,
        image: productInput.image || null,
        available: productInput.available,
        sortOrder: categoryChanged ? nextSortOrder(menu.products, productInput.categoryId) : existing.sortOrder,
      },
    });
    return getMenuData();
  }

  menu.products = menu.products.map((product) =>
    product.id === id
      ? {
          ...product,
          ...productInput,
          sortOrder: categoryChanged ? nextSortOrder(menu.products, productInput.categoryId) : product.sortOrder,
          updatedAt: nowIso(),
        }
      : product,
  );
  await writeJsonMenu(menu);
  return getMenuData();
}

export async function deleteProduct(id: string) {
  if (hasDatabase()) {
    await prisma.product.delete({ where: { id } });
    return getMenuData();
  }

  const menu = await getMenuData();
  menu.products = menu.products.filter((product) => product.id !== id);
  await writeJsonMenu(menu);
  return getMenuData();
}

export async function reorderProducts(categoryId: string, orderedIds: string[]) {
  if (!categoryId || !orderedIds.length) {
    throw new MenuValidationError("Product order is required.");
  }

  if (hasDatabase()) {
    await prisma.$transaction(
      orderedIds.map((id, index) =>
        prisma.product.update({
          where: { id },
          data: { categoryId, sortOrder: index },
        }),
      ),
    );
    return getMenuData();
  }

  const menu = await getMenuData();
  const orderMap = new Map(orderedIds.map((id, index) => [id, index]));
  menu.products = menu.products.map((product) =>
    product.categoryId === categoryId && orderMap.has(product.id)
      ? { ...product, sortOrder: orderMap.get(product.id) ?? product.sortOrder, updatedAt: nowIso() }
      : product,
  );
  await writeJsonMenu(menu);
  return getMenuData();
}

export async function createCategory(input: Partial<CategoryInput>) {
  const menu = await getMenuData();
  const categoryInput = cleanCategoryInput(input);
  const baseSlug = slugify(categoryInput.name.en || categoryInput.name.mk, "category");
  const slug = uniqueSlug(baseSlug, menu.categories);
  const sortOrder = menu.categories.reduce((highest, category) => Math.max(highest, category.sortOrder), -1) + 1;

  if (hasDatabase()) {
    await prisma.category.create({
      data: {
        name: categoryInput.name as unknown as Prisma.InputJsonValue,
        slug,
        image: categoryInput.image || null,
        sortOrder,
      },
    });
    return getMenuData();
  }

  const timestamp = nowIso();
  menu.categories.push({
    id: `category-${randomUUID()}`,
    name: categoryInput.name,
    slug,
    image: categoryInput.image || "",
    sortOrder,
    createdAt: timestamp,
    updatedAt: timestamp,
  });
  await writeJsonMenu(menu);
  return getMenuData();
}

export async function updateCategory(id: string, input: Partial<CategoryInput>) {
  const menu = await getMenuData();
  const existing = menu.categories.find((category) => category.id === id);
  if (!existing) {
    throw new MenuValidationError("Category not found.");
  }
  const categoryInput = cleanCategoryInput(input);
  const baseSlug = slugify(categoryInput.name.en || categoryInput.name.mk, existing.slug);
  const slug = uniqueSlug(baseSlug, menu.categories, id);

  if (hasDatabase()) {
    await prisma.category.update({
      where: { id },
      data: {
        name: categoryInput.name as unknown as Prisma.InputJsonValue,
        slug,
        image: categoryInput.image || null,
      },
    });
    return getMenuData();
  }

  menu.categories = menu.categories.map((category) =>
    category.id === id
      ? { ...category, name: categoryInput.name, slug, image: categoryInput.image || "", updatedAt: nowIso() }
      : category,
  );
  await writeJsonMenu(menu);
  return getMenuData();
}

export async function deleteCategory(id: string) {
  if (hasDatabase()) {
    await prisma.category.delete({ where: { id } });
    return getMenuData();
  }

  const menu = await getMenuData();
  menu.categories = menu.categories.filter((category) => category.id !== id);
  menu.products = menu.products.filter((product) => product.categoryId !== id);
  await writeJsonMenu(menu);
  return getMenuData();
}

export async function reorderCategories(orderedIds: string[]) {
  if (!orderedIds.length) {
    throw new MenuValidationError("Category order is required.");
  }

  if (hasDatabase()) {
    await prisma.$transaction(
      orderedIds.map((id, index) =>
        prisma.category.update({
          where: { id },
          data: { sortOrder: index },
        }),
      ),
    );
    return getMenuData();
  }

  const menu = await getMenuData();
  const orderMap = new Map(orderedIds.map((id, index) => [id, index]));
  menu.categories = menu.categories.map((category) =>
    orderMap.has(category.id)
      ? { ...category, sortOrder: orderMap.get(category.id) ?? category.sortOrder, updatedAt: nowIso() }
      : category,
  );
  await writeJsonMenu(menu);
  return getMenuData();
}

export function menuErrorResponse(error: unknown) {
  if (error instanceof MenuSetupError) {
    return { message: error.message, status: error.status };
  }
  if (error instanceof MenuValidationError) {
    return { message: error.message, status: error.status };
  }
  return { message: "Unexpected menu error.", status: 500 };
}
