import Link from "next/link";
import { requireAdmin } from "@/lib/authz";
import { prisma } from "@/lib/prisma";
import { formatDZD } from "@/lib/format";

export default async function AdminDashboardPage() {
  await requireAdmin();

  const [userCount, sellerCount, pendingSellers, orderCount, orderItems] = await Promise.all([
    prisma.user.count(),
    prisma.sellerProfile.count({ where: { status: "APPROVED" } }),
    prisma.sellerProfile.count({ where: { status: "PENDING" } }),
    prisma.order.count(),
    prisma.orderItem.findMany({
      where: { status: { not: "CANCELLED" } },
      select: { subtotal: true, commissionAmount: true },
    }),
  ]);

  const gmv = orderItems.reduce((sum, i) => sum + i.subtotal, 0);
  const commissionRevenue = orderItems.reduce((sum, i) => sum + i.commissionAmount, 0);

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-xl font-semibold text-gray-900 mb-6">Tableau de bord admin</h1>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
        <Stat label="Utilisateurs" value={String(userCount)} />
        <Stat label="Vendeurs actifs" value={String(sellerCount)} />
        <Stat label="Demandes en attente" value={String(pendingSellers)} />
        <Stat label="Commandes" value={String(orderCount)} />
        <Stat label="Volume d'affaires (GMV)" value={formatDZD(gmv)} />
        <Stat label="Revenu de commission" value={formatDZD(commissionRevenue)} />
      </div>

      <div className="flex gap-4 text-sm">
        <Link href="/admin/sellers" className="text-brand font-medium hover:underline">
          Gérer les vendeurs →
        </Link>
        <Link href="/admin/categories" className="text-brand font-medium hover:underline">
          Gérer les catégories →
        </Link>
        <Link href="/admin/orders" className="text-brand font-medium hover:underline">
          Voir les commandes →
        </Link>
      </div>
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
