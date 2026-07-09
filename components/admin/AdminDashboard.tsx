"use client";

import { useMemo, useState } from "react";
import type { Category, CategoryInput, Language, MenuData, Product, ProductInput } from "@/lib/types";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { AdminProductTable } from "@/components/admin/AdminProductTable";
import { CategoryManager } from "@/components/admin/CategoryManager";
import { ProductForm } from "@/components/admin/ProductForm";

type AdminDashboardProps = {
  initialMenu: MenuData;
};

type ApiMenuResponse = {
  menu: MenuData;
  message?: string;
};

async function readApiResponse(response: Response): Promise<ApiMenuResponse> {
  const body = (await response.json().catch(() => null)) as ApiMenuResponse | { message?: string } | null;
  if (!response.ok) {
    throw new Error(body?.message || "Request failed.");
  }
  if (!body || !("menu" in body)) {
    throw new Error("Invalid API response.");
  }
  return body;
}

export function AdminDashboard({ initialMenu }: AdminDashboardProps) {
  const [menu, setMenu] = useState(initialMenu);
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [language, setLanguage] = useState<Language>("mk");
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showProductForm, setShowProductForm] = useState(false);
  const [message, setMessage] = useState("");

  const filteredProducts = useMemo(() => {
    const cleanQuery = query.trim().toLowerCase();
    return menu.products.filter((product) => {
      const matchesCategory = categoryFilter === "all" || product.categoryId === categoryFilter;
      if (!matchesCategory) {
        return false;
      }
      if (!cleanQuery) {
        return true;
      }
      return [product.name.mk, product.name.en, product.description.mk, product.description.en]
        .join(" ")
        .toLowerCase()
        .includes(cleanQuery);
    });
  }, [categoryFilter, menu.products, query]);

  const defaultCategoryId = categoryFilter !== "all" ? categoryFilter : menu.categories[0]?.id || "";

  async function mutate(path: string, init: RequestInit) {
    setMessage("");
    const response = await fetch(path, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(init.headers || {}),
      },
    });
    const body = await readApiResponse(response);
    setMenu(body.menu);
    setMessage(body.message || "Saved.");
  }

  async function saveProduct(input: ProductInput, productId?: string) {
    await mutate(productId ? `/api/admin/products/${productId}` : "/api/admin/products", {
      method: productId ? "PUT" : "POST",
      body: JSON.stringify(input),
    });
    setShowProductForm(false);
    setEditingProduct(null);
  }

  function addProduct() {
    if (!menu.categories.length) {
      setMessage("Add a category before adding products.");
      return;
    }
    setEditingProduct(null);
    setShowProductForm(true);
  }

  async function deleteProduct(product: Product) {
    if (!window.confirm(`Delete ${product.name.en || product.name.mk}?`)) {
      return;
    }
    await mutate(`/api/admin/products/${product.id}`, { method: "DELETE" });
  }

  async function toggleProduct(product: Product) {
    await saveProduct({ ...product, available: !product.available }, product.id);
  }

  async function moveProduct(product: Product, direction: "up" | "down") {
    const categoryProducts = menu.products.filter((item) => item.categoryId === product.categoryId).sort((a, b) => a.sortOrder - b.sortOrder);
    const index = categoryProducts.findIndex((item) => item.id === product.id);
    const nextIndex = direction === "up" ? index - 1 : index + 1;
    if (index === -1 || nextIndex < 0 || nextIndex >= categoryProducts.length) {
      return;
    }
    const ordered = [...categoryProducts];
    [ordered[index], ordered[nextIndex]] = [ordered[nextIndex], ordered[index]];
    await mutate("/api/admin/products/reorder", {
      method: "POST",
      body: JSON.stringify({ categoryId: product.categoryId, orderedIds: ordered.map((item) => item.id) }),
    });
  }

  async function createCategory(input: CategoryInput) {
    await mutate("/api/admin/categories", {
      method: "POST",
      body: JSON.stringify(input),
    });
  }

  async function updateCategory(categoryId: string, input: CategoryInput) {
    await mutate(`/api/admin/categories/${categoryId}`, {
      method: "PUT",
      body: JSON.stringify(input),
    });
  }

  async function deleteCategory(category: Category) {
    const productsInCategory = menu.products.filter((product) => product.categoryId === category.id).length;
    const messageText = productsInCategory
      ? `Delete ${category.name.en || category.name.mk} and its ${productsInCategory} products?`
      : `Delete ${category.name.en || category.name.mk}?`;
    if (!window.confirm(messageText)) {
      return;
    }
    await mutate(`/api/admin/categories/${category.id}`, { method: "DELETE" });
  }

  async function moveCategory(category: Category, direction: "up" | "down") {
    const ordered = [...menu.categories].sort((a, b) => a.sortOrder - b.sortOrder);
    const index = ordered.findIndex((item) => item.id === category.id);
    const nextIndex = direction === "up" ? index - 1 : index + 1;
    if (index === -1 || nextIndex < 0 || nextIndex >= ordered.length) {
      return;
    }
    [ordered[index], ordered[nextIndex]] = [ordered[nextIndex], ordered[index]];
    await mutate("/api/admin/categories/reorder", {
      method: "POST",
      body: JSON.stringify({ orderedIds: ordered.map((item) => item.id) }),
    });
  }

  return (
    <main className="min-h-screen bg-brand-cream px-3 py-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-5">
        <AdminHeader productCount={menu.products.length} categoryCount={menu.categories.length} />

        <section className="rounded-[2rem] border border-brand-gold/20 bg-white p-4 shadow-soft">
          <div className="grid gap-3 lg:grid-cols-[1fr_220px_160px_auto] lg:items-end">
            <label>
              <span className="mb-1 block text-sm font-bold text-stone-600">Search products</span>
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Name or ingredients"
                type="search"
                className="w-full rounded-2xl border-stone-200"
              />
            </label>
            <label>
              <span className="mb-1 block text-sm font-bold text-stone-600">Category</span>
              <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)} className="w-full rounded-2xl border-stone-200">
                <option value="all">All categories</option>
                {menu.categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name.mk} / {category.name.en}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span className="mb-1 block text-sm font-bold text-stone-600">Language</span>
              <select value={language} onChange={(event) => setLanguage(event.target.value as Language)} className="w-full rounded-2xl border-stone-200">
                <option value="mk">Macedonian</option>
                <option value="en">English</option>
              </select>
            </label>
            <button type="button" onClick={addProduct} className="rounded-2xl bg-brand-ink px-5 py-3 font-black text-white transition hover:bg-brand-amber">
              Add Product
            </button>
          </div>
          {message ? <p className="mt-3 text-sm font-bold text-brand-leaf">{message}</p> : null}
        </section>

        <AdminProductTable
          products={filteredProducts}
          categories={menu.categories}
          language={language}
          currency={menu.currency}
          onEdit={(product) => {
            setEditingProduct(product);
            setShowProductForm(true);
          }}
          onDelete={deleteProduct}
          onToggleAvailable={toggleProduct}
          onMove={moveProduct}
        />

        <CategoryManager
          categories={menu.categories}
          onCreate={createCategory}
          onUpdate={updateCategory}
          onDelete={deleteCategory}
          onMove={moveCategory}
        />

        {showProductForm ? (
          <ProductForm
            product={editingProduct}
            categories={menu.categories}
            defaultCategoryId={defaultCategoryId}
            onCancel={() => {
              setShowProductForm(false);
              setEditingProduct(null);
            }}
            onSave={saveProduct}
          />
        ) : null}
      </div>
    </main>
  );
}
