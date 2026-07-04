import Link from "next/link";
import { requireUser } from "@/lib/authz";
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

export default async function OrdersPage() {
  const user = await requireUser();

  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: { items: true },
  });

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-xl font-semibold text-gray-900 mb-6">Mes commandes</h1>

      {orders.length === 0 ? (
        <p className="text-sm text-gray-500">
          Vous n&apos;avez pas encore de commande.{" "}
          <Link href="/products" className="text-brand font-medium hover:underline">
            Commencer mes achats
          </Link>
        </p>
      ) : (
        <ul className="space-y-3">
          {orders.map((order) => (
            <li key={order.id}>
              <Link
                href={`/account/orders/${order.id}`}
                className="flex items-center justify-between border border-gray-200 rounded-lg p-4 hover:border-brand"
              >
                <div>
                  <p className="text-sm font-medium text-gray-900">{order.orderNumber}</p>
                  <p className="text-xs text-gray-500">
                    {order.items.length} article(s) · {new Date(order.createdAt).toLocaleDateString("fr-DZ")}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-brand-dark">{formatDZD(order.total)}</p>
                  <p className="text-xs text-gray-500">{STATUS_LABELS[order.status]}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
