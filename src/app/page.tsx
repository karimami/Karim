import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ProductCard } from "@/components/product-card";

export default async function Home() {
  const [categories, products] = await Promise.all([
    prisma.category.findMany({
      where: { parentId: null },
      orderBy: { name: "asc" },
    }),
    prisma.product.findMany({
      where: { status: "ACTIVE" },
      include: { seller: { select: { storeName: true } } },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
  ]);

  return (
    <div>
      <section className="bg-gradient-to-br from-brand-dark to-brand text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <h1 className="text-3xl sm:text-5xl font-bold max-w-2xl">
            Tout ce dont vous avez besoin, livré partout en Algérie.
          </h1>
          <p className="mt-4 text-lg text-white/90 max-w-xl">
            Achetez auprès de milliers de vendeurs locaux. Paiement à la livraison
            dans les 58 wilayas.
          </p>
          <div className="mt-8 flex gap-3">
            <Link
              href="/products"
              className="rounded-md bg-white px-5 py-2.5 text-sm font-semibold text-brand-dark hover:bg-gray-100"
            >
              Découvrir les produits
            </Link>
            <Link
              href="/seller/register"
              className="rounded-md border border-white/60 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
            >
              Vendre sur Atlas Market
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Catégories populaires</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/products?category=${c.slug}`}
              className="rounded-lg border border-gray-200 bg-white p-4 text-center text-sm font-medium text-gray-700 hover:border-brand hover:text-brand transition-colors"
            >
              {c.name}
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-16">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Nouveautés</h2>
          <Link href="/products" className="text-sm text-brand font-medium hover:underline">
            Voir tout
          </Link>
        </div>
        {products.length === 0 ? (
          <p className="text-sm text-gray-500">Aucun produit disponible pour le moment.</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
