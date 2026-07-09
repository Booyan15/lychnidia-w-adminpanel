import { PrismaClient } from "@prisma/client";
import fs from "node:fs/promises";
import path from "node:path";

const prisma = new PrismaClient();
const dataPath = path.join(process.cwd(), "data", "menu.json");

function asDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? new Date() : date;
}

function text(value, fallback = "") {
  if (value === null || value === undefined) {
    return fallback;
  }
  return String(value);
}

function localized(value, fallback = {}) {
  if (typeof value === "string") {
    return { mk: value, en: value };
  }

  const record = value && typeof value === "object" ? value : {};
  const mk = text(record.mk, fallback.mk || fallback.en || "");
  const en = text(record.en, fallback.en || fallback.mk || "");

  return {
    mk: mk || en,
    en: en || mk,
  };
}

function fallbackDescription(category) {
  const categoryName = localized(category?.name);
  return {
    mk: categoryName.mk || categoryName.en || "Производ",
    en: categoryName.en || categoryName.mk || "Menu item",
  };
}

async function main() {
  const raw = await fs.readFile(dataPath, "utf8");
  const menu = JSON.parse(raw);
  const categoriesById = new Map(menu.categories.map((category) => [category.id, category]));

  for (const category of menu.categories) {
    await prisma.category.upsert({
      where: { id: category.id },
      update: {
        name: localized(category.name),
        slug: category.slug,
        image: category.image || null,
        sortOrder: category.sortOrder,
      },
      create: {
        id: category.id,
        name: localized(category.name),
        slug: category.slug,
        image: category.image || null,
        sortOrder: category.sortOrder,
        createdAt: asDate(category.createdAt),
        updatedAt: asDate(category.updatedAt),
      },
    });
  }

  for (const product of menu.products) {
    const category = categoriesById.get(product.categoryId);
    if (!category) {
      throw new Error(`Product ${product.id} references missing category ${product.categoryId}.`);
    }

    const descriptionFallback = fallbackDescription(category);
    const description = localized(product.description, descriptionFallback);
    const productData = {
      name: localized(product.name),
      description: {
        mk: description.mk.trim() || descriptionFallback.mk,
        en: description.en.trim() || descriptionFallback.en,
      },
      price: text(product.price),
      categoryId: product.categoryId,
      image: null,
      available: product.available !== false,
      sortOrder: product.sortOrder,
    };

    await prisma.product.upsert({
      where: { id: product.id },
      update: productData,
      create: {
        id: product.id,
        ...productData,
        createdAt: asDate(product.createdAt),
        updatedAt: asDate(product.updatedAt),
      },
    });
  }

  console.log(`Seeded ${menu.categories.length} categories and ${menu.products.length} products.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
