import { auth } from "@/lib/auth/config";
import { prisma } from "@/lib/db";
import { RetailerOrderList } from "@/components/RetailerOrders/RetailerOrderList";

export const dynamic = "force-dynamic";

export default async function RetailerOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ placed?: string }>;
}) {
  const session = await auth();
  if (!session) return null;

  const params = await searchParams;

  const orders = await prisma.order.findMany({
    where: { retailerId: session.user.id },
    orderBy: { createdAt: "desc" },
    include: {
      lines: {
        include: { product: { select: { name: true, sku: true } } },
      },
    },
  });

  return (
    <RetailerOrderList
      orders={orders.map((o) => ({
        id: o.id,
        status: o.status,
        totalAmount: o.totalAmount,
        createdAt: o.createdAt.toISOString(),
        lines: o.lines.map((l) => ({
          rawText: l.rawText,
          quantity: l.quantity,
          unit: l.unit,
          totalPrice: l.totalPrice,
          product: l.product ? { name: l.product.name, sku: l.product.sku } : null,
        })),
      }))}
      placedId={params.placed}
    />
  );
}
