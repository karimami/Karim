import { requireAdmin } from "@/lib/authz";
import { prisma } from "@/lib/prisma";
import { createCategoryAction, deleteCategoryAction } from "@/lib/actions/admin";

export default async function AdminCategoriesPage() {
  await requireAdmin();

  const categories = await prisma.category.findMany({
    include: { parent: true, _count: { select: { products: true } } },
    orderBy: { name: "asc" },
  });

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-xl font-semibold text-gray-900 mb-6">Catégories</h1>

      <form action={createCategoryAction} className="flex gap-2 mb-6">
        <input
          name="name"
          placeholder="Nom de la catégorie"
          required
          className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm"
        />
        <select name="parentId" className="rounded-md border border-gray-300 px-3 py-2 text-sm">
          <option value="">Sans parent</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <button
          type="submit"
          className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark"
        >
          Ajouter
        </button>
      </form>

      <div className="border border-gray-200 rounded-lg divide-y divide-gray-100">
        {categories.map((c) => (
          <div key={c.id} className="p-3 flex items-center justify-between text-sm">
            <span>
              {c.name}
              {c.parent && <span className="text-gray-400"> — sous-catégorie de {c.parent.name}</span>}
              <span className="text-gray-400"> · {c._count.products} produit(s)</span>
            </span>
            <form action={deleteCategoryAction}>
              <input type="hidden" name="categoryId" value={c.id} />
              <button type="submit" className="text-accent font-medium hover:underline">
                Supprimer
              </button>
            </form>
          </div>
        ))}
      </div>
    </div>
  );
}
