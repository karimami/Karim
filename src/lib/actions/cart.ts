"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

async function getOrCreateCart(userId: string) {
  const cart = await prisma.cart.findUnique({ where: { userId } });
  if (cart) return cart;
  return prisma.cart.create({ data: { userId } });
}

export async function addToCartAction(formData: FormData) {
  const session = await auth();
  const productId = formData.get("productId") as string;
  const quantity = Math.max(1, Number(formData.get("quantity") ?? 1));
  const redirectTo = (formData.get("redirectTo") as string) || "/cart";

  if (!session?.user) {
    redirect(`/login?callbackUrl=${encodeURIComponent(redirectTo)}`);
  }

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product || product.status !== "ACTIVE") {
    throw new Error("Produit indisponible.");
  }

  const cart = await getOrCreateCart(session.user.id);

  const existing = await prisma.cartItem.findUnique({
    where: { cartId_productId: { cartId: cart.id, productId } },
  });

  if (existing) {
    await prisma.cartItem.update({
      where: { id: existing.id },
      data: { quantity: Math.min(product.stock, existing.quantity + quantity) },
    });
  } else {
    await prisma.cartItem.create({
      data: { cartId: cart.id, productId, quantity: Math.min(product.stock, quantity) },
    });
  }

  revalidatePath("/cart");
  revalidatePath(redirectTo);
  redirect(redirectTo === "/cart" ? "/cart" : redirectTo);
}

export async function updateCartItemAction(formData: FormData) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const itemId = formData.get("itemId") as string;
  const quantity = Number(formData.get("quantity"));

  const item = await prisma.cartItem.findUnique({
    where: { id: itemId },
    include: { cart: true, product: true },
  });
  if (!item || item.cart.userId !== session.user.id) {
    throw new Error("Article introuvable.");
  }

  if (quantity <= 0) {
    await prisma.cartItem.delete({ where: { id: itemId } });
  } else {
    await prisma.cartItem.update({
      where: { id: itemId },
      data: { quantity: Math.min(item.product.stock, quantity) },
    });
  }

  revalidatePath("/cart");
}

export async function removeCartItemAction(formData: FormData) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const itemId = formData.get("itemId") as string;
  const item = await prisma.cartItem.findUnique({ where: { id: itemId }, include: { cart: true } });
  if (!item || item.cart.userId !== session.user.id) {
    throw new Error("Article introuvable.");
  }

  await prisma.cartItem.delete({ where: { id: itemId } });
  revalidatePath("/cart");
}
