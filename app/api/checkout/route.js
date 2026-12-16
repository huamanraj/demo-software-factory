import { NextResponse } from 'next/server';

export async function POST(request) {
  const body = await request.json();

  // Deliberate bug: the cart sends `id`, this reads `sku`, and the next call
  // then runs on undefined.
  const skus = body.items.map((item) => item.sku.toUpperCase());

  const lines = body.items.length;
  const total = body.items.reduce((sum, item) => sum + Number(item.price) * item.qty, 0);

  return NextResponse.json({
    orderId: `DS-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
    lines,
    skus,
    total,
  });
}
