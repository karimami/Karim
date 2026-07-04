import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ProductCard } from "@/components/product-card";
import type { Prisma } from "@/generated/prisma/client";

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const { q, category } = await searchParams;

  const where: Prisma.ProductWhereInput = { status: "ACTIVE" };
  if (q) {
    where.title = { contains: q, mode: "insensitive" };
  }
  if (category) {
    where.category = { slug: category };
  }

  const [products, categories, activeCategory] = await Promise.all([
    prisma.product.findMany({
      where,
      include: { seller: { select: { storeName: true } } },
      orderBy: { createdAt: "desc" },
      take: 60,
    }),
    prisma.category.findMany({ where: { parentId: null }, orderBy: { name: "asc" } }),
    category ? prisma.category.findUnique({ where: { slug: category } }) : null,
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 flex gap-8">
      <aside className="w-48 shrink-0 hidden md:block">
        <h2 className="text-sm font-semibold text-gray-900 mb-3">Catégories</h2>
        <ul className="space-y-1 text-sm">
          <li>
            <Link
              href="/products"
              className={`block px-2 py-1 rounded ${!category ? "bg-brand/10 text-brand font-medium" : "text-gray-600 hover:text-brand"}`}
            >
              Toutes
            </Link>
          </li>
          {categories.map((c) => (
            <li key={c.id}>
              <Link
                href={`/products?category=${c.slug}`}
                className={`block px-2 py-1 rounded ${category === c.slug ? "bg-brand/10 text-brand font-medium" : "text-gray-600 hover:text-brand"}`}
              >
                {c.name}
              </Link>
            </li>
          ))}
        </ul>
      </aside>

      <div className="flex-1">
        <h1 className="text-xl font-semibold text-gray-900 mb-1">
          {q ? `Résultats pour "${q}"` : activeCategory ? activeCategory.name : "Tous les produits"}
        </h1>
        <p className="text-sm text-gray-500 mb-6">{products.length} produit(s)</p>

        {products.length === 0 ? (
          <p className="text-sm text-gray-500">Aucun produit trouvé.</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
