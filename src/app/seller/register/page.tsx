import { redirect } from "next/navigation";
import { requireUser } from "@/lib/authz";
import { prisma } from "@/lib/prisma";
import { WILAYAS } from "@/lib/wilayas";
import { applySellerAction } from "@/lib/actions/seller";

export default async function SellerRegisterPage() {
  const user = await requireUser();

  const existing = await prisma.sellerProfile.findUnique({ where: { userId: user.id } });
  if (existing) redirect("/seller/dashboard");

  return (
    <div className="mx-auto max-w-lg px-4 py-12">
      <h1 className="text-2xl font-bold text-brand-dark mb-2">Devenir vendeur sur Atlas Market</h1>
      <p className="text-sm text-gray-600 mb-6">
        Créez votre boutique et vendez auprès de clients partout en Algérie. Votre demande
        sera examinée par notre équipe avant activation.
      </p>

      <form action={applySellerAction} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Nom de la boutique</label>
          <input
            name="storeName"
            required
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-brand"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description (facultatif)</label>
          <textarea
            name="description"
            rows={3}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-brand"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Wilaya</label>
            <select
              name="wilaya"
              required
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-brand"
            >
              <option value="">Sélectionner</option>
              {WILAYAS.map((w) => (
                <option key={w} value={w}>{w}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Téléphone</label>
            <input
              name="phone"
              required
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-brand"
            />
          </div>
        </div>
        <button
          type="submit"
          className="w-full rounded-md bg-brand py-2.5 text-sm font-semibold text-white hover:bg-brand-dark"
        >
          Envoyer ma demande
        </button>
      </form>
    </div>
  );
}
