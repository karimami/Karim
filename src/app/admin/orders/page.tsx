import { requireAdmin } from "@/lib/authz";
import { prisma } from "@/lib/prisma";
import { formatDZD } from "@/lib/format";

const STATUS_LABELS: Record<string, string> = {
  PENDING: "En attente",
  CONFIRMED: "Confirmée",
  PROCESSING: "En préparation",
  SHIPPED: "Expédiée",
  DELIVERED: "Livrée",
  CANCELLED: "Annulée",
};

export default async function AdminOrdersPage() {
  await requireAdmin();

  const orders = await prisma.order.findMany({
    include: { user: { select: { name: true, email: true } }, items: true },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-xl font-semibold text-gray-900 mb-6">Commandes</h1>

      <div className="border border-gray-200 rounded-lg divide-y divide-gray-100">
        {orders.map((o) => (
          <div key={o.id} className="p-4 flex items-center justify-between text-sm">
            <div>
              <p className="font-medium text-gray-900">{o.orderNumber}</p>
              <p className="text-xs text-gray-500">
                {o.user.name} · {o.user.email} · {o.items.length} article(s) ·{" "}
                {new Date(o.createdAt).toLocaleDateString("fr-DZ")}
              </p>
            </div>
            <div className="text-right">
              <p className="font-semibold text-brand-dark">{formatDZD(o.total)}</p>
              <p className="text-xs text-gray-500">{STATUS_LABELS[o.status]}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
