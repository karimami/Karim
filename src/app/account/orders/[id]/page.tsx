import { notFound } from "next/navigation";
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

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;

  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: true, address: true },
  });

  if (!order || order.userId !== user.id) notFound();

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-xl font-semibold text-gray-900">Commande {order.orderNumber}</h1>
      <p className="text-sm text-gray-500 mt-1">
        Passée le {new Date(order.createdAt).toLocaleDateString("fr-DZ")} · Statut :{" "}
        <span className="font-medium text-brand-dark">{STATUS_LABELS[order.status]}</span>
      </p>

      <div className="mt-6 grid sm:grid-cols-2 gap-6">
        <div className="border border-gray-200 rounded-lg p-4">
          <h2 className="text-sm font-semibold text-gray-900 mb-2">Adresse de livraison</h2>
          <p className="text-sm text-gray-600">
            {order.address.fullName}<br />
            {order.address.phone}<br />
            {order.address.street}, {order.address.commune}, {order.address.wilaya}
          </p>
        </div>
        <div className="border border-gray-200 rounded-lg p-4">
          <h2 className="text-sm font-semibold text-gray-900 mb-2">Paiement</h2>
          <p className="text-sm text-gray-600">💵 Paiement à la livraison (COD)</p>
        </div>
      </div>

      <div className="mt-6 border border-gray-200 rounded-lg divide-y divide-gray-100">
        {order.items.map((item) => (
          <div key={item.id} className="flex justify-between p-4 text-sm">
            <div>
              <p className="font-medium text-gray-900">{item.title}</p>
              <p className="text-gray-500">Qté {item.quantity} · {STATUS_LABELS[item.status]}</p>
            </div>
            <p className="font-medium text-gray-900">{formatDZD(item.subtotal)}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 flex justify-end">
        <div className="text-sm space-y-1 w-56">
          <div className="flex justify-between text-gray-600">
            <span>Sous-total</span>
            <span>{formatDZD(order.subtotal)}</span>
          </div>
          <div className="flex justify-between text-gray-600">
            <span>Livraison</span>
            <span>{formatDZD(order.shippingFee)}</span>
          </div>
          <div className="flex justify-between font-semibold text-gray-900 text-base">
            <span>Total</span>
            <span>{formatDZD(order.total)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
