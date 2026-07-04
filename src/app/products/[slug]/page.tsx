import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatDZD } from "@/lib/format";
import { addToCartAction } from "@/lib/actions/cart";
import { submitReviewAction } from "@/lib/actions/reviews";
import { auth } from "@/auth";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const [product, session] = await Promise.all([
    prisma.product.findUnique({
      where: { slug },
      include: {
        seller: { select: { storeName: true, storeSlug: true, wilaya: true } },
        category: true,
        reviews: { include: { user: { select: { name: true } } }, orderBy: { createdAt: "desc" } },
      },
    }),
    auth(),
  ]);

  if (!product || product.status !== "ACTIVE") notFound();

  const avgRating =
    product.reviews.length > 0
      ? product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.reviews.length
      : null;

  const myReview = session?.user
    ? product.reviews.find((r) => r.user && r.userId === session.user.id)
    : undefined;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="text-xs text-gray-500 mb-4">
        <Link href="/products" className="hover:text-brand">Produits</Link>
        {" / "}
        <Link href={`/products?category=${product.category.slug}`} className="hover:text-brand">
          {product.category.name}
        </Link>
      </div>

      <div className="grid md:grid-cols-2 gap-10">
        <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden flex items-center justify-center">
          {product.images[0] ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={product.images[0]} alt={product.title} className="h-full w-full object-cover" />
          ) : (
            <span className="text-gray-400 text-sm">Pas d&apos;image</span>
          )}
        </div>

        <div>
          <h1 className="text-2xl font-bold text-gray-900">{product.title}</h1>
          <Link
            href={`/products?category=${product.category.slug}`}
            className="text-sm text-gray-500 hover:text-brand"
          >
            Vendu par <span className="font-medium">{product.seller.storeName}</span> · {product.seller.wilaya}
          </Link>

          {avgRating !== null && (
            <p className="mt-2 text-sm text-gray-600">
              ★ {avgRating.toFixed(1)} ({product.reviews.length} avis)
            </p>
          )}

          <div className="mt-4 flex items-baseline gap-3">
            <span className="text-3xl font-bold text-brand-dark">{formatDZD(product.price)}</span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="text-gray-400 line-through">{formatDZD(product.compareAtPrice)}</span>
            )}
          </div>

          <p className="mt-4 text-sm text-gray-700 whitespace-pre-line">{product.description}</p>

          <p className="mt-4 text-sm">
            {product.stock > 0 ? (
              <span className="text-brand font-medium">En stock ({product.stock} disponibles)</span>
            ) : (
              <span className="text-accent font-medium">Rupture de stock</span>
            )}
          </p>

          {product.stock > 0 && (
            <form action={addToCartAction} className="mt-6 flex items-center gap-3">
              <input type="hidden" name="productId" value={product.id} />
              <input type="hidden" name="redirectTo" value={`/products/${product.slug}`} />
              <input
                type="number"
                name="quantity"
                defaultValue={1}
                min={1}
                max={product.stock}
                className="w-20 rounded-md border border-gray-300 px-2 py-2 text-sm"
              />
              <button
                type="submit"
                className="rounded-md bg-brand px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark"
              >
                Ajouter au panier
              </button>
            </form>
          )}

          <p className="mt-3 text-xs text-gray-500">Paiement à la livraison disponible.</p>
        </div>
      </div>

      <section className="mt-16 max-w-2xl">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Avis clients</h2>

        {session?.user && (
          <form action={submitReviewAction} className="mb-8 space-y-2 border border-gray-200 rounded-lg p-4">
            <input type="hidden" name="productId" value={product.id} />
            <input type="hidden" name="slug" value={product.slug} />
            <label className="block text-sm font-medium text-gray-700">
              {myReview ? "Modifier votre avis" : "Laisser un avis"}
            </label>
            <select
              name="rating"
              defaultValue={myReview?.rating ?? 5}
              className="rounded-md border border-gray-300 px-2 py-1.5 text-sm"
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n} étoile{n > 1 ? "s" : ""}
                </option>
              ))}
            </select>
            <textarea
              name="comment"
              defaultValue={myReview?.comment ?? ""}
              placeholder="Votre commentaire (facultatif)"
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
              rows={2}
            />
            <button
              type="submit"
              className="rounded-md bg-brand-dark px-4 py-2 text-sm font-medium text-white hover:bg-brand"
            >
              Envoyer
            </button>
          </form>
        )}

        {product.reviews.length === 0 ? (
          <p className="text-sm text-gray-500">Aucun avis pour le moment.</p>
        ) : (
          <ul className="space-y-4">
            {product.reviews.map((r) => (
              <li key={r.id} className="border-b border-gray-100 pb-4">
                <p className="text-sm font-medium text-gray-900">
                  {r.user.name} · ★ {r.rating}
                </p>
                {r.comment && <p className="text-sm text-gray-600 mt-1">{r.comment}</p>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
