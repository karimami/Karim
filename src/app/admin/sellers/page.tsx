import { requireAdmin } from "@/lib/authz";
import { prisma } from "@/lib/prisma";
import {
  approveSellerAction,
  rejectSellerAction,
  suspendSellerAction,
  updateCommissionRateAction,
} from "@/lib/actions/admin";

const STATUS_LABELS: Record<string, string> = {
  PENDING: "En attente",
  APPROVED: "Approuvé",
  REJECTED: "Refusé",
  SUSPENDED: "Suspendu",
};

export default async function AdminSellersPage() {
  await requireAdmin();

  const sellers = await prisma.sellerProfile.findMany({
    include: { user: { select: { name: true, email: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-xl font-semibold text-gray-900 mb-6">Vendeurs</h1>

      <div className="border border-gray-200 rounded-lg divide-y divide-gray-100">
        {sellers.map((s) => (
          <div key={s.id} className="p-4 flex items-center justify-between gap-4 flex-wrap">
            <div>
              <p className="text-sm font-medium text-gray-900">{s.storeName}</p>
              <p className="text-xs text-gray-500">
                {s.user.name} · {s.user.email} · {s.wilaya}
              </p>
              <p className="text-xs mt-1">
                <span className="font-medium text-brand-dark bg-brand/10 rounded-full px-2 py-0.5">
                  {STATUS_LABELS[s.status]}
                </span>
              </p>
            </div>

            <div className="flex items-center gap-3">
              <form action={updateCommissionRateAction} className="flex items-center gap-1">
                <input type="hidden" name="sellerId" value={s.id} />
                <input
                  type="number"
                  name="commissionRate"
                  step="0.01"
                  min={0}
                  max={1}
                  defaultValue={s.commissionRate}
                  className="w-20 rounded-md border border-gray-300 px-2 py-1 text-xs"
                />
                <button type="submit" className="text-xs text-brand font-medium hover:underline">
                  Commission
                </button>
              </form>

              {s.status !== "APPROVED" && (
                <form action={approveSellerAction}>
                  <input type="hidden" name="sellerId" value={s.id} />
                  <button type="submit" className="text-xs text-brand font-medium hover:underline">
                    Approuver
                  </button>
                </form>
              )}
              {s.status !== "REJECTED" && (
                <form action={rejectSellerAction}>
                  <input type="hidden" name="sellerId" value={s.id} />
                  <button type="submit" className="text-xs text-accent font-medium hover:underline">
                    Refuser
                  </button>
                </form>
              )}
              {s.status === "APPROVED" && (
                <form action={suspendSellerAction}>
                  <input type="hidden" name="sellerId" value={s.id} />
                  <button type="submit" className="text-xs text-accent font-medium hover:underline">
                    Suspendre
                  </button>
                </form>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
