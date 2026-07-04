import { requireApprovedSeller } from "@/lib/authz";
import { prisma } from "@/lib/prisma";
import { formatDZD } from "@/lib/format";
import { advanceOrderItemStatusAction, cancelOrderItemAction } from "@/lib/actions/seller";

const STATUS_LABELS: Record<string, string> = {
  PENDING: "En attente",
  CONFIRMED: "Confirmée",
  PROCESSING: "En préparation",
  SHIPPED: "Expédiée",
  DELIVERED: "Livrée",
  CANCELLED: "Annulée",
};

const NEXT_ACTION_LABEL: Record<string, string> = {
  PENDING: "Confirmer",
  CONFIRMED: "Préparer",
  PROCESSING: "Expédier",
  SHIPPED: "Marquer livrée",
};

export default async function SellerOrdersPage() {
  const { seller } = await requireApprovedSeller();

  const items = await prisma.orderItem.findMany({
    where: { sellerId: seller.id },
    include: {
      order: { include: { address: true, user: { select: { name: true, phone: true } } } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-xl font-semibold text-gray-900 mb-6">Mes commandes</h1>

      {items.length === 0 ? (
        <p className="text-sm text-gray-500">Aucune commande pour le moment.</p>
      ) : (
        <div className="border border-gray-200 rounded-lg divide-y divide-gray-100">
          {items.map((item) => (
            <div key={item.id} className="p-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-gray-900">{item.title}</p>
                <p className="text-xs text-gray-500">
                  Commande {item.order.orderNumber} · Qté {item.quantity} · {formatDZD(item.subtotal)}
                </p>
                <p className="text-xs text-gray-500">
                  Livraison : {item.order.address.commune}, {item.order.address.wilaya} ·{" "}
                  {item.order.address.phone}
                </p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className="text-xs font-medium text-brand-dark bg-brand/10 rounded-full px-2.5 py-1">
                  {STATUS_LABELS[item.status]}
                </span>
                {NEXT_ACTION_LABEL[item.status] && (
                  <form action={advanceOrderItemStatusAction}>
                    <input type="hidden" name="itemId" value={item.id} />
                    <button type="submit" className="text-sm text-brand font-medium hover:underline">
                      {NEXT_ACTION_LABEL[item.status]}
                    </button>
                  </form>
                )}
                {item.status !== "DELIVERED" && item.status !== "CANCELLED" && (
                  <form action={cancelOrderItemAction}>
                    <input type="hidden" name="itemId" value={item.id} />
                    <button type="submit" className="text-sm text-accent font-medium hover:underline">
                      Annuler
                    </button>
                  </form>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
