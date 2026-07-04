import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { formatDZD } from "@/lib/format";
import { WILAYAS } from "@/lib/wilayas";
import { placeOrderAction } from "@/lib/actions/orders";

const SHIPPING_FEE = 400;

export default async function CheckoutPage() {
  const session = await auth();
  if (!session?.user) return null;

  const [cart, addresses] = await Promise.all([
    prisma.cart.findUnique({
      where: { userId: session.user.id },
      include: { items: { include: { product: true } } },
    }),
    prisma.address.findMany({
      where: { userId: session.user.id },
      orderBy: { isDefault: "desc" },
    }),
  ]);

  const items = cart?.items ?? [];

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="text-xl font-semibold text-gray-900">Aucun article à commander</h1>
        <Link href="/products" className="mt-4 inline-block text-brand font-medium hover:underline">
          Continuer mes achats
        </Link>
      </div>
    );
  }

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const total = subtotal + SHIPPING_FEE;

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-xl font-semibold text-gray-900 mb-6">Finaliser la commande</h1>

      <form action={placeOrderAction} className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-6">
          <div className="border border-gray-200 rounded-lg p-5">
            <h2 className="text-sm font-semibold text-gray-900 mb-4">Adresse de livraison</h2>

            {addresses.length > 0 && (
              <div className="space-y-2 mb-4">
                {addresses.map((a, i) => (
                  <label key={a.id} className="flex items-start gap-2 text-sm border border-gray-200 rounded-md p-3 cursor-pointer has-[:checked]:border-brand">
                    <input type="radio" name="addressId" value={a.id} defaultChecked={i === 0} className="mt-1" />
                    <span>
                      <span className="font-medium text-gray-900">{a.fullName}</span> · {a.phone}
                      <br />
                      {a.street}, {a.commune}, {a.wilaya}
                    </span>
                  </label>
                ))}
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input type="radio" name="addressId" value="" />
                  Utiliser une nouvelle adresse
                </label>
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-3">
              <input name="fullName" placeholder="Nom complet" required={addresses.length === 0} className="rounded-md border border-gray-300 px-3 py-2 text-sm sm:col-span-2" />
              <input name="phone" placeholder="Téléphone" required={addresses.length === 0} className="rounded-md border border-gray-300 px-3 py-2 text-sm" />
              <select name="wilaya" required={addresses.length === 0} className="rounded-md border border-gray-300 px-3 py-2 text-sm">
                <option value="">Wilaya</option>
                {WILAYAS.map((w) => (
                  <option key={w} value={w}>{w}</option>
                ))}
              </select>
              <input name="commune" placeholder="Commune" required={addresses.length === 0} className="rounded-md border border-gray-300 px-3 py-2 text-sm" />
              <input name="street" placeholder="Adresse (rue, n°...)" required={addresses.length === 0} className="rounded-md border border-gray-300 px-3 py-2 text-sm sm:col-span-2" />
            </div>
            {addresses.length > 0 && (
              <p className="text-xs text-gray-500 mt-2">
                Remplissez ces champs uniquement si vous choisissez « Utiliser une nouvelle adresse ».
              </p>
            )}
          </div>

          <div className="border border-gray-200 rounded-lg p-5">
            <h2 className="text-sm font-semibold text-gray-900 mb-2">Mode de paiement</h2>
            <p className="text-sm text-gray-700">💵 Paiement à la livraison (COD)</p>
          </div>
        </div>

        <div className="border border-gray-200 rounded-lg p-5 h-fit space-y-3">
          <h2 className="text-sm font-semibold text-gray-900">Résumé de la commande</h2>
          <ul className="text-sm text-gray-600 space-y-1 max-h-48 overflow-y-auto">
            {items.map((item) => (
              <li key={item.id} className="flex justify-between gap-2">
                <span className="truncate">{item.product.title} × {item.quantity}</span>
                <span className="shrink-0">{formatDZD(item.product.price * item.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="border-t border-gray-100 pt-3 space-y-1 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Sous-total</span>
              <span>{formatDZD(subtotal)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Livraison</span>
              <span>{formatDZD(SHIPPING_FEE)}</span>
            </div>
            <div className="flex justify-between font-semibold text-gray-900 text-base pt-1">
              <span>Total</span>
              <span>{formatDZD(total)}</span>
            </div>
          </div>
          <button
            type="submit"
            className="w-full rounded-md bg-brand py-2.5 text-sm font-semibold text-white hover:bg-brand-dark"
          >
            Confirmer la commande
          </button>
        </div>
      </form>
    </div>
  );
}
