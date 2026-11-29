import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth, withAuth } from "@/lib/auth/guards";

export const dynamic = "force-dynamic";

export const GET = withAuth(async () => {
  await requireAuth();

  const products = await prisma.product.findMany({
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      sku: true,
      unit: true,
      pricePerUnit: true,
      category: true,
    },
  });

  return NextResponse.json({ products });
});
