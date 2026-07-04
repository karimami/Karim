"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import slugify from "@/lib/slugify";
import { prisma } from "@/lib/prisma";
import { requireApprovedSeller, requireUser } from "@/lib/authz";
import { WILAYAS } from "@/lib/wilayas";
import type { $Enums } from "@/generated/prisma/client";

const applySchema = z.object({
  storeName: z.string().min(2, "Le nom de la boutique est requis."),
  description: z.string().optional(),
  wilaya: z.enum(WILAYAS),
  phone: z.string().min(8, "Numéro de téléphone invalide."),
});

export async function applySellerAction(formData: FormData) {
  const user = await requireUser();

  const existing = await prisma.sellerProfile.findUnique({ where: { userId: user.id } });
  if (existing) redirect("/seller/dashboard");

  const parsed = applySchema.safeParse({
    storeName: formData.get("storeName"),
    description: formData.get("description"),
    wilaya: formData.get("wilaya"),
    phone: formData.get("phone"),
  });
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Formulaire invalide.");
  }

  const baseSlug = slugify(parsed.data.storeName);
  let slug = baseSlug;
  let n = 1;
  while (await prisma.sellerProfile.findUnique({ where: { storeSlug: slug } })) {
    slug = `${baseSlug}-${n++}`;
  }

  await prisma.$transaction([
    prisma.sellerProfile.create({
      data: {
        userId: user.id,
        storeName: parsed.data.storeName,
        storeSlug: slug,
        description: parsed.data.description || null,
        wilaya: parsed.data.wilaya,
        phone: parsed.data.phone,
      },
    }),
    prisma.user.update({ where: { id: user.id }, data: { role: "SELLER" } }),
  ]);

  redirect("/seller/dashboard");
}

const productSchema = z.object({
  title: z.string().min(3, "Le titre est requis."),
  description: z.string().min(10, "La description est requise."),
  price: z.coerce.number().positive("Le prix doit être positif."),
  compareAtPrice: z.coerce.number().positive().optional().or(z.literal("")),
  stock: z.coerce.number().int().nonnegative(),
  categoryId: z.string().min(1, "La catégorie est requise."),
  images: z.string().optional(),
});

function parseImages(raw: string | undefined): string[] {
  if (!raw) return [];
  return raw
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
}

export async function createProductAction(formData: FormData) {
  const { seller } = await requireApprovedSeller();

  const parsed = productSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
    price: formData.get("price"),
    compareAtPrice: formData.get("compareAtPrice") || "",
    stock: formData.get("stock"),
    categoryId: formData.get("categoryId"),
    images: formData.get("images"),
  });
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Formulaire invalide.");
  }

  const baseSlug = slugify(parsed.data.title);
  let slug = baseSlug;
  let n = 1;
  while (await prisma.product.findUnique({ where: { slug } })) {
    slug = `${baseSlug}-${n++}`;
  }

  await prisma.product.create({
    data: {
      sellerId: seller.id,
      categoryId: parsed.data.categoryId,
      title: parsed.data.title,
      slug,
      description: parsed.data.description,
      price: parsed.data.price,
      compareAtPrice: parsed.data.compareAtPrice ? Number(parsed.data.compareAtPrice) : null,
      stock: parsed.data.stock,
      images: parseImages(parsed.data.images),
    },
  });

  revalidatePath("/seller/products");
  redirect("/seller/products");
}

export async function updateProductAction(formData: FormData) {
  const { seller } = await requireApprovedSeller();
  const productId = formData.get("productId") as string;

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product || product.sellerId !== seller.id) {
    throw new Error("Produit introuvable.");
  }

  const parsed = productSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
    price: formData.get("price"),
    compareAtPrice: formData.get("compareAtPrice") || "",
    stock: formData.get("stock"),
    categoryId: formData.get("categoryId"),
    images: formData.get("images"),
  });
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Formulaire invalide.");
  }

  const status = formData.get("status") as string;

  await prisma.product.update({
    where: { id: productId },
    data: {
      categoryId: parsed.data.categoryId,
      title: parsed.data.title,
      description: parsed.data.description,
      price: parsed.data.price,
      compareAtPrice: parsed.data.compareAtPrice ? Number(parsed.data.compareAtPrice) : null,
      stock: parsed.data.stock,
      images: parseImages(parsed.data.images),
      status: status === "ARCHIVED" ? "ARCHIVED" : "ACTIVE",
    },
  });

  revalidatePath("/seller/products");
  redirect("/seller/products");
}

export async function deleteProductAction(formData: FormData) {
  const { seller } = await requireApprovedSeller();
  const productId = formData.get("productId") as string;

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product || product.sellerId !== seller.id) {
    throw new Error("Produit introuvable.");
  }

  await prisma.product.update({ where: { id: productId }, data: { status: "ARCHIVED" } });
  revalidatePath("/seller/products");
}

const NEXT_STATUS: Partial<Record<$Enums.OrderStatus, $Enums.OrderStatus>> = {
  PENDING: "CONFIRMED",
  CONFIRMED: "PROCESSING",
  PROCESSING: "SHIPPED",
  SHIPPED: "DELIVERED",
};

export async function advanceOrderItemStatusAction(formData: FormData) {
  const { seller } = await requireApprovedSeller();
  const itemId = formData.get("itemId") as string;

  const item = await prisma.orderItem.findUnique({ where: { id: itemId } });
  if (!item || item.sellerId !== seller.id) {
    throw new Error("Article introuvable.");
  }

  const next = NEXT_STATUS[item.status];
  if (!next) return;

  await prisma.orderItem.update({ where: { id: itemId }, data: { status: next } });
  revalidatePath("/seller/orders");
}

export async function cancelOrderItemAction(formData: FormData) {
  const { seller } = await requireApprovedSeller();
  const itemId = formData.get("itemId") as string;

  const item = await prisma.orderItem.findUnique({ where: { id: itemId } });
  if (!item || item.sellerId !== seller.id) {
    throw new Error("Article introuvable.");
  }
  if (item.status === "DELIVERED" || item.status === "CANCELLED") return;

  await prisma.$transaction([
    prisma.orderItem.update({ where: { id: itemId }, data: { status: "CANCELLED" } }),
    prisma.product.update({
      where: { id: item.productId },
      data: { stock: { increment: item.quantity } },
    }),
  ]);

  revalidatePath("/seller/orders");
}
