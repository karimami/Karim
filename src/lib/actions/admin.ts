"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/authz";
import slugify from "@/lib/slugify";

export async function approveSellerAction(formData: FormData) {
  await requireAdmin();
  const sellerId = formData.get("sellerId") as string;
  await prisma.sellerProfile.update({
    where: { id: sellerId },
    data: { status: "APPROVED", rejectionReason: null },
  });
  revalidatePath("/admin/sellers");
}

export async function rejectSellerAction(formData: FormData) {
  await requireAdmin();
  const sellerId = formData.get("sellerId") as string;
  const reason = (formData.get("reason") as string) || null;
  await prisma.sellerProfile.update({
    where: { id: sellerId },
    data: { status: "REJECTED", rejectionReason: reason },
  });
  revalidatePath("/admin/sellers");
}

export async function suspendSellerAction(formData: FormData) {
  await requireAdmin();
  const sellerId = formData.get("sellerId") as string;
  await prisma.sellerProfile.update({
    where: { id: sellerId },
    data: { status: "SUSPENDED" },
  });
  revalidatePath("/admin/sellers");
}

export async function updateCommissionRateAction(formData: FormData) {
  await requireAdmin();
  const sellerId = formData.get("sellerId") as string;
  const rate = Number(formData.get("commissionRate"));
  if (Number.isNaN(rate) || rate < 0 || rate > 1) {
    throw new Error("Taux de commission invalide.");
  }
  await prisma.sellerProfile.update({ where: { id: sellerId }, data: { commissionRate: rate } });
  revalidatePath("/admin/sellers");
}

const categorySchema = z.object({
  name: z.string().min(2, "Le nom est requis."),
  parentId: z.string().optional(),
});

export async function createCategoryAction(formData: FormData) {
  await requireAdmin();
  const parsed = categorySchema.safeParse({
    name: formData.get("name"),
    parentId: formData.get("parentId") || undefined,
  });
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Formulaire invalide.");
  }

  const baseSlug = slugify(parsed.data.name);
  let slug = baseSlug;
  let n = 1;
  while (await prisma.category.findUnique({ where: { slug } })) {
    slug = `${baseSlug}-${n++}`;
  }

  await prisma.category.create({
    data: { name: parsed.data.name, slug, parentId: parsed.data.parentId || null },
  });
  revalidatePath("/admin/categories");
}

export async function deleteCategoryAction(formData: FormData) {
  await requireAdmin();
  const categoryId = formData.get("categoryId") as string;
  const productCount = await prisma.product.count({ where: { categoryId } });
  if (productCount > 0) {
    throw new Error("Impossible de supprimer une catégorie contenant des produits.");
  }
  await prisma.category.delete({ where: { id: categoryId } });
  revalidatePath("/admin/categories");
}
