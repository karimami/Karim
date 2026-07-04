import { notFound } from "next/navigation";
import { requireApprovedSeller } from "@/lib/authz";
import { prisma } from "@/lib/prisma";
import { updateProductAction } from "@/lib/actions/seller";
import { ProductForm } from "../../product-form";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { seller } = await requireApprovedSeller();
  const { id } = await params;

  const [product, categories] = await Promise.all([
    prisma.product.findUnique({ where: { id } }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
  ]);

  if (!product || product.sellerId !== seller.id) notFound();

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-xl font-semibold text-gray-900 mb-6">Modifier le produit</h1>
      <ProductForm categories={categories} action={updateProductAction} product={product} />
    </div>
  );
}
