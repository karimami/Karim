import Link from "next/link";
import { requireApprovedSeller } from "@/lib/authz";
import { prisma } from "@/lib/prisma";
import { formatDZD } from "@/lib/format";
import { deleteProductAction } from "@/lib/actions/seller";

export default async function SellerProductsPage() {
  const { seller } = await requireApprovedSeller();

  const products = await prisma.product.findMany({
    where: { sellerId: seller.id, status: { not: "ARCHIVED" } },
    include: { category: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-semibold text-gray-900">Mes produits</h1>
        <Link
          href="/seller/products/new"
          className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark"
        >
          + Ajouter un produit
        </Link>
      </div>

      {products.length === 0 ? (
        <p className="text-sm text-gray-500">Vous n&apos;avez pas encore de produit.</p>
      ) : (
        <div className="border border-gray-200 rounded-lg divide-y divide-gray-100">
          {products.map((p) => (
            <div key={p.id} className="flex items-center justify-between p-4">
              <div>
                <p className="text-sm font-medium text-gray-900">{p.title}</p>
                <p className="text-xs text-gray-500">
                  {p.category.name} · {formatDZD(p.price)} · Stock {p.stock}
                </p>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Link href={`/seller/products/${p.id}/edit`} className="text-brand font-medium hover:underline">
                  Modifier
                </Link>
                <form action={deleteProductAction}>
                  <input type="hidden" name="productId" value={p.id} />
                  <button type="submit" className="text-accent font-medium hover:underline">
                    Archiver
                  </button>
                </form>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
