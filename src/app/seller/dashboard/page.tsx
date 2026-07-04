import Link from "next/link";
import { requireSellerProfile } from "@/lib/authz";
import { prisma } from "@/lib/prisma";
import { formatDZD } from "@/lib/format";

export default async function SellerDashboardPage() {
  const { seller } = await requireSellerProfile();

  if (seller.status === "PENDING") {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <h1 className="text-xl font-semibold text-gray-900">Demande en cours d&apos;examen</h1>
        <p className="mt-3 text-sm text-gray-600">
          Merci d&apos;avoir postulé, <strong>{seller.storeName}</strong>. Notre équipe examine votre
          demande. Vous serez notifié dès que votre boutique sera approuvée.
        </p>
      </div>
    );
  }

  if (seller.status === "REJECTED" || seller.status === "SUSPENDED") {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <h1 className="text-xl font-semibold text-accent">
          {seller.status === "REJECTED" ? "Demande refusée" : "Boutique suspendue"}
        </h1>
        {seller.rejectionReason && (
          <p className="mt-3 text-sm text-gray-600">Raison : {seller.rejectionReason}</p>
        )}
      </div>
    );
  }

  const [productCount, activeOrderItems, allItems] = await Promise.all([
    prisma.product.count({ where: { sellerId: seller.id, status: { not: "ARCHIVED" } } }),
    prisma.orderItem.count({
      where: { sellerId: seller.id, status: { in: ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED"] } },
    }),
    prisma.orderItem.findMany({
      where: { sellerId: seller.id, status: { not: "CANCELLED" } },
      select: { subtotal: true, commissionAmount: true },
    }),
  ]);

  const revenue = allItems.reduce((sum, i) => sum + i.subtotal, 0);
  const commission = allItems.reduce((sum, i) => sum + i.commissionAmount, 0);
  const netEarnings = revenue - commission;

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-semibold text-gray-900">Bonjour, {seller.storeName}</h1>
        <Link
          href="/seller/products/new"
          className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark"
        >
          + Ajouter un produit
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        <Stat label="Produits actifs" value={String(productCount)} />
        <Stat label="Commandes en cours" value={String(activeOrderItems)} />
        <Stat label="Chiffre d'affaires" value={formatDZD(revenue)} />
        <Stat label="Gains nets (commission déduite)" value={formatDZD(netEarnings)} />
      </div>

      <div className="flex gap-3 text-sm">
        <Link href="/seller/products" className="text-brand font-medium hover:underline">
          Gérer mes produits →
        </Link>
        <Link href="/seller/orders" className="text-brand font-medium hover:underline">
          Gérer mes commandes →
        </Link>
      </div>

      <p className="mt-6 text-xs text-gray-500">
        Taux de commission Atlas Market : {(seller.commissionRate * 100).toFixed(0)}%
      </p>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-gray-200 rounded-lg p-4">
      <p className="text-xs text-gray-500">{label}</p>
      <p className="text-lg font-semibold text-gray-900 mt-1">{value}</p>
    </div>
  );
}
