import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { formatDZD } from "@/lib/format";
import { updateCartItemAction, removeCartItemAction } from "@/lib/actions/cart";

export default async function CartPage() {
  const session = await auth();

  if (!session?.user) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="text-xl font-semibold text-gray-900">Votre panier</h1>
        <p className="mt-2 text-sm text-gray-600">
          <Link href="/login?callbackUrl=/cart" className="text-brand font-medium hover:underline">
            Connectez-vous
          </Link>{" "}
          pour voir votre panier.
        </p>
      </div>
    );
  }

  const cart = await prisma.cart.findUnique({
    where: { userId: session.user.id },
    include: {
      items: {
        include: { product: { include: { seller: { select: { storeName: true } } } } },
        orderBy: { id: "asc" },
      },
    },
  });

  const items = cart?.items ?? [];
  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-xl font-semibold text-gray-900 mb-6">Votre panier</h1>

      {items.length === 0 ? (
        <p className="text-sm text-gray-500">
          Votre panier est vide.{" "}
          <Link href="/products" className="text-brand font-medium hover:underline">
            Découvrir des produits
          </Link>
        </p>
      ) : (
        <div className="grid md:grid-cols-3 gap-8">
          <ul className="md:col-span-2 space-y-4">
            {items.map((item) => (
              <li key={item.id} className="flex gap-4 border border-gray-200 rounded-lg p-4">
                <div className="h-20 w-20 bg-gray-100 rounded-md overflow-hidden shrink-0 flex items-center justify-center">
                  {item.product.images[0] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.product.images[0]}
                      alt={item.product.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="text-[10px] text-gray-400">Pas d&apos;image</span>
                  )}
                </div>
                <div className="flex-1">
                  <Link
                    href={`/products/${item.product.slug}`}
                    className="text-sm font-medium text-gray-900 hover:text-brand"
                  >
                    {item.product.title}
                  </Link>
                  <p className="text-xs text-gray-500">{item.product.seller.storeName}</p>
                  <p className="text-sm text-brand-dark font-semibold mt-1">
                    {formatDZD(item.product.price)}
                  </p>

                  <div className="mt-2 flex items-center gap-3">
                    <form action={updateCartItemAction} className="flex items-center gap-2">
                      <input type="hidden" name="itemId" value={item.id} />
                      <input
                        type="number"
                        name="quantity"
                        defaultValue={item.quantity}
                        min={1}
                        max={item.product.stock}
                        className="w-16 rounded-md border border-gray-300 px-2 py-1 text-sm"
                      />
                      <button
                        type="submit"
                        className="text-xs text-brand font-medium hover:underline"
                      >
                        Mettre à jour
                      </button>
                    </form>
                    <form action={removeCartItemAction}>
                      <input type="hidden" name="itemId" value={item.id} />
                      <button type="submit" className="text-xs text-accent font-medium hover:underline">
                        Supprimer
                      </button>
                    </form>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <div className="border border-gray-200 rounded-lg p-5 h-fit">
            <h2 className="text-sm font-semibold text-gray-900 mb-3">Résumé</h2>
            <div className="flex justify-between text-sm text-gray-600 mb-2">
              <span>Sous-total</span>
              <span>{formatDZD(subtotal)}</span>
            </div>
            <p className="text-xs text-gray-500 mb-4">Frais de livraison calculés à l&apos;étape suivante.</p>
            <Link
              href="/checkout"
              className="block w-full text-center rounded-md bg-brand py-2.5 text-sm font-semibold text-white hover:bg-brand-dark"
            >
              Passer la commande
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
