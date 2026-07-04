import { requireApprovedSeller } from "@/lib/authz";
import { prisma } from "@/lib/prisma";
import { createProductAction } from "@/lib/actions/seller";
import { ProductForm } from "../product-form";

export default async function NewProductPage() {
  await requireApprovedSeller();
  const categories = await prisma.category.findMany({ orderBy: { name: "asc" } });

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-xl font-semibold text-gray-900 mb-6">Ajouter un produit</h1>
      <ProductForm categories={categories} action={createProductAction} />
    </div>
  );
}
