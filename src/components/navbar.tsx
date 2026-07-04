import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { SignOutButton } from "@/components/sign-out-button";

export async function Navbar() {
  const session = await auth();

  let cartCount = 0;
  if (session?.user) {
    const cart = await prisma.cart.findUnique({
      where: { userId: session.user.id },
      include: { items: true },
    });
    cartCount = cart?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 0;
  }

  const categories = await prisma.category.findMany({
    where: { parentId: null },
    orderBy: { name: "asc" },
    take: 8,
  });

  return (
    <header className="border-b border-gray-200 bg-white sticky top-0 z-40">
      <div className="bg-brand text-white text-xs py-1.5 text-center px-4">
        Livraison dans les 58 wilayas · Paiement à la livraison (COD)
      </div>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-3 flex items-center gap-4">
        <Link href="/" className="text-xl font-bold text-brand-dark shrink-0">
          Atlas <span className="text-accent">Market</span>
        </Link>

        <form action="/products" method="GET" className="flex-1 hidden sm:flex">
          <input
            type="text"
            name="q"
            placeholder="Rechercher des produits..."
            className="w-full rounded-l-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-brand"
          />
          <button
            type="submit"
            className="rounded-r-md bg-brand px-4 text-sm font-medium text-white hover:bg-brand-dark"
          >
            Rechercher
          </button>
        </form>

        <nav className="flex items-center gap-4 text-sm shrink-0">
          <Link href="/cart" className="relative text-gray-700 hover:text-brand">
            Panier
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-3 rounded-full bg-accent text-white text-[10px] px-1.5 py-0.5">
                {cartCount}
              </span>
            )}
          </Link>

          {!session?.user && (
            <Link href="/login" className="text-gray-700 hover:text-brand">
              Se connecter
            </Link>
          )}

          {session?.user && (
            <>
              <Link href="/account/orders" className="text-gray-700 hover:text-brand">
                Mes commandes
              </Link>
              {(session.user.role === "SELLER" || session.user.role === "ADMIN") && (
                <Link href="/seller/dashboard" className="text-gray-700 hover:text-brand">
                  Espace vendeur
                </Link>
              )}
              {session.user.role === "ADMIN" && (
                <Link href="/admin/dashboard" className="text-gray-700 hover:text-brand">
                  Admin
                </Link>
              )}
              <SignOutButton />
            </>
          )}
        </nav>
      </div>
      <div className="border-t border-gray-100">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-2 flex gap-4 overflow-x-auto text-sm text-gray-600">
          {categories.map((c) => (
            <Link key={c.id} href={`/products?category=${c.slug}`} className="whitespace-nowrap hover:text-brand">
              {c.name}
            </Link>
          ))}
          <Link href="/seller/register" className="whitespace-nowrap text-brand font-medium ml-auto">
            Vendre sur Atlas Market
          </Link>
        </div>
      </div>
    </header>
  );
}
