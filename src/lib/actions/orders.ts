"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { WILAYAS } from "@/lib/wilayas";

const SHIPPING_FEE = 400;

const newAddressSchema = z.object({
  fullName: z.string().min(2),
  phone: z.string().min(8),
  wilaya: z.enum(WILAYAS),
  commune: z.string().min(2),
  street: z.string().min(4),
});

export async function placeOrderAction(formData: FormData) {
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=/checkout");
  const userId = session.user.id;

  let addressId = formData.get("addressId") as string;

  if (!addressId) {
    const parsed = newAddressSchema.safeParse({
      fullName: formData.get("fullName"),
      phone: formData.get("phone"),
      wilaya: formData.get("wilaya"),
      commune: formData.get("commune"),
      street: formData.get("street"),
    });
    if (!parsed.success) {
      throw new Error("Adresse de livraison invalide.");
    }
    const address = await prisma.address.create({
      data: { ...parsed.data, userId },
    });
    addressId = address.id;
  } else {
    const address = await prisma.address.findUnique({ where: { id: addressId } });
    if (!address || address.userId !== userId) {
      throw new Error("Adresse invalide.");
    }
  }

  const cart = await prisma.cart.findUnique({
    where: { userId },
    include: { items: { include: { product: { include: { seller: true } } } } },
  });

  if (!cart || cart.items.length === 0) {
    throw new Error("Votre panier est vide.");
  }

  for (const item of cart.items) {
    if (item.quantity > item.product.stock) {
      throw new Error(`Stock insuffisant pour ${item.product.title}.`);
    }
  }

  const subtotal = cart.items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const total = subtotal + SHIPPING_FEE;
  const orderNumber = `AM-${Date.now().toString(36).toUpperCase()}`;

  const order = await prisma.$transaction(async (tx) => {
    const created = await tx.order.create({
      data: {
        orderNumber,
        userId,
        addressId,
        subtotal,
        shippingFee: SHIPPING_FEE,
        total,
        items: {
          create: cart.items.map((item) => ({
            productId: item.productId,
            sellerId: item.product.sellerId,
            title: item.product.title,
            price: item.product.price,
            quantity: item.quantity,
            subtotal: item.product.price * item.quantity,
            commissionRate: item.product.seller.commissionRate,
            commissionAmount:
              item.product.price * item.quantity * item.product.seller.commissionRate,
          })),
        },
      },
    });

    for (const item of cart.items) {
      await tx.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.quantity } },
      });
    }

    await tx.cartItem.deleteMany({ where: { cartId: cart.id } });

    return created;
  });

  revalidatePath("/cart");
  redirect(`/account/orders/${order.id}`);
}
