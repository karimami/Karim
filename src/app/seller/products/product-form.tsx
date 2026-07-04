import type { Category, Product } from "@/generated/prisma/client";

export function ProductForm({
  categories,
  action,
  product,
}: {
  categories: Category[];
  action: (formData: FormData) => void;
  product?: Product;
}) {
  return (
    <form action={action} className="space-y-4 max-w-xl">
      {product && <input type="hidden" name="productId" value={product.id} />}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Titre</label>
        <input
          name="title"
          required
          defaultValue={product?.title}
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Catégorie</label>
        <select
          name="categoryId"
          required
          defaultValue={product?.categoryId ?? ""}
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
        >
          <option value="">Sélectionner</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
        <textarea
          name="description"
          required
          rows={4}
          defaultValue={product?.description}
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
        />
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Prix (DA)</label>
          <input
            type="number"
            name="price"
            required
            min={1}
            defaultValue={product?.price}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Prix barré</label>
          <input
            type="number"
            name="compareAtPrice"
            min={1}
            defaultValue={product?.compareAtPrice ?? ""}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Stock</label>
          <input
            type="number"
            name="stock"
            required
            min={0}
            defaultValue={product?.stock ?? 0}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          URLs des images (une par ligne)
        </label>
        <textarea
          name="images"
          rows={3}
          defaultValue={product?.images.join("\n")}
          placeholder="https://..."
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
        />
      </div>

      {product && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Statut</label>
          <select
            name="status"
            defaultValue={product.status}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
          >
            <option value="ACTIVE">Actif</option>
            <option value="ARCHIVED">Archivé</option>
          </select>
        </div>
      )}

      <button
        type="submit"
        className="rounded-md bg-brand px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark"
      >
        {product ? "Enregistrer" : "Créer le produit"}
      </button>
    </form>
  );
}
