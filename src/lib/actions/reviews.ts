"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

export async function submitReviewAction(formData: FormData) {
  const session = await auth();
  const productId = formData.get("productId") as string;
  const slug = formData.get("slug") as string;
  const rating = Number(formData.get("rating"));
  const comment = (formData.get("comment") as string) || null;

  if (!session?.user) {
    redirect(`/login?callbackUrl=${encodeURIComponent(`/products/${slug}`)}`);
  }

  if (rating < 1 || rating > 5) {
    throw new Error("Note invalide.");
  }

  await prisma.review.upsert({
    where: { productId_userId: { productId, userId: session.user.id } },
    update: { rating, comment },
    create: { productId, userId: session.user.id, rating, comment },
  });

  revalidatePath(`/products/${slug}`);
}
