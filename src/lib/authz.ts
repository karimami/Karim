import "server-only";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function requireUser() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  return session.user;
}

export async function requireSellerProfile() {
  const user = await requireUser();
  if (user.role !== "SELLER" && user.role !== "ADMIN") redirect("/");

  const seller = await prisma.sellerProfile.findUnique({ where: { userId: user.id } });
  if (!seller) redirect("/seller/register");
  return { user, seller };
}

export async function requireApprovedSeller() {
  const { user, seller } = await requireSellerProfile();
  if (seller.status !== "APPROVED") redirect("/seller/dashboard");
  return { user, seller };
}

export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "ADMIN") redirect("/");
  return user;
}
