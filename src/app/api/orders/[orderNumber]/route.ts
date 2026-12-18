import { NextRequest, NextResponse } from "next/server";
import { findOrderByToken } from "@/lib/storage";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ orderNumber: string }> }
) {
  const { orderNumber } = await context.params;
  const token = req.nextUrl.searchParams.get("token") ?? "";

  if (!orderNumber || !token || token.length < 16) {
    return NextResponse.json(
      { error: "Доступ к заказу требует действительный токен подтверждения." },
      { status: 403 }
    );
  }

  const order = findOrderByToken(orderNumber, token);
  if (!order) {
    return NextResponse.json(
      { error: "Заказ не найден или ключ доступа не совпадает." },
      { status: 404 }
    );
  }

  return NextResponse.json({ order });
}
