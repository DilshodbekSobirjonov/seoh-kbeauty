import { z } from 'zod';
import { createHash } from 'node:crypto';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { consumeRateLimit } from '@/lib/rate-limit';
import {
  DEFAULT_MAXIMUM_ORDER_AMOUNT,
  DEFAULT_MINIMUM_ORDER_AMOUNT,
  getOrderLimitViolation,
  OrderLimitError,
} from '@/lib/order-limits';

const checkoutSchema = z.object({
  name: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(9).max(30).regex(/^\+?[0-9()\-\s.]+$/),
  address: z.string().trim().min(8).max(500),
  city: z.string().trim().min(2).max(100),
  notes: z.string().trim().max(1000).optional().default(''),
  idempotencyKey: z.string().uuid(),
  items: z.array(z.object({
    id: z.string().cuid(),
    quantity: z.number().int().min(1).max(20),
  })).min(1).max(50),
});

function requestIp(request: Request) {
  return request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
    || request.headers.get('x-real-ip')
    || 'unknown';
}

export async function POST(request: Request) {
  let parsedIdempotencyKey: string | undefined;
  let computedRequestHash: string | undefined;
  try {
    const contentLength = Number(request.headers.get('content-length') || 0);
    if (contentLength > 50_000) return Response.json({ success: false, error: 'Request too large.' }, { status: 413 });
    if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) {
      return Response.json({ success: false, error: 'Content-Type must be application/json.' }, { status: 415 });
    }

    const rawBody = await request.text();
    if (new TextEncoder().encode(rawBody).byteLength > 50_000) {
      return Response.json({ success: false, error: 'Request too large.' }, { status: 413 });
    }
    const input = checkoutSchema.parse(JSON.parse(rawBody));
    parsedIdempotencyKey = input.idempotencyKey;

    const quantities = new Map<string, number>();
    for (const item of input.items) quantities.set(item.id, (quantities.get(item.id) || 0) + item.quantity);
    const requestedItems = Array.from(quantities, ([id, quantity]) => ({ id, quantity }));
    if (requestedItems.some((item) => item.quantity > 20)) {
      return Response.json({ success: false, error: 'Maximum quantity is 20 per product.' }, { status: 400 });
    }

    const normalizedRequest = JSON.stringify({
      customer: { name: input.name.trim(), phone: input.phone.trim(), address: input.address.trim(), city: input.city.trim(), notes: (input.notes || '').trim() },
      items: [...requestedItems].sort((a, b) => a.id.localeCompare(b.id)),
    });
    const requestHash = createHash('sha256').update(normalizedRequest).digest('hex');
    computedRequestHash = requestHash;

    const existing = await prisma.order.findUnique({ where: { idempotencyKey: input.idempotencyKey } });
    if (existing) {
      if (existing.requestHash && existing.requestHash !== requestHash) {
        return Response.json({ success: false, error: 'Idempotency key was used for another request.' }, { status: 409 });
      }
      return Response.json({ success: true, orderId: existing.id });
    }

    const limit = await consumeRateLimit('checkout', requestIp(request), 8, 60 * 60);
    if (!limit.allowed) return Response.json({ success: false, error: 'Too many orders. Please contact support if you need help.' }, { status: 429 });

    const order = await prisma.$transaction(async (tx) => {
      const [products, settings] = await Promise.all([
        tx.product.findMany({
          where: { id: { in: requestedItems.map((item) => item.id) }, isActive: true },
          select: { id: true, price: true, stock: true, name: true },
        }),
        tx.siteSettings.findUnique({
          where: { id: 'default' },
          select: { minimumOrderAmount: true, maximumOrderAmount: true },
        }),
      ]);
      if (products.length !== requestedItems.length) throw new Error('PRODUCT_UNAVAILABLE');

      const orderItems = [];
      let totalAmount = new Prisma.Decimal(0);
      for (const requested of requestedItems) {
        const product = products.find((candidate) => candidate.id === requested.id)!;
        totalAmount = totalAmount.add(new Prisma.Decimal(product.price.toString()).mul(requested.quantity));
        orderItems.push({ productId: product.id, quantity: requested.quantity, priceAtOrder: product.price });
      }

      const violation = getOrderLimitViolation(totalAmount.toNumber(), {
        minimumOrderAmount: Number(settings?.minimumOrderAmount ?? DEFAULT_MINIMUM_ORDER_AMOUNT),
        maximumOrderAmount: Number(settings?.maximumOrderAmount ?? DEFAULT_MAXIMUM_ORDER_AMOUNT),
      });
      if (violation) throw new OrderLimitError(violation);

      for (const requested of requestedItems) {
        const product = products.find((candidate) => candidate.id === requested.id)!;
        const reserved = await tx.product.updateMany({
          where: { id: product.id, isActive: true, stock: { gte: requested.quantity } },
          data: { stock: { decrement: requested.quantity } },
        });
        if (reserved.count !== 1) throw new Error(`OUT_OF_STOCK:${product.name}`);
      }

      return tx.order.create({
        data: {
          idempotencyKey: input.idempotencyKey,
          requestHash,
          customerName: input.name,
          customerPhone: input.phone,
          customerAddress: input.address,
          city: input.city,
          notes: input.notes || null,
          totalAmount,
          status: 'PENDING',
          paymentMethod: 'COD',
          paymentStatus: 'UNPAID',
          items: { create: orderItems },
        },
      });
    });

    return Response.json({ success: true, orderId: order.id }, { status: 201 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002' && parsedIdempotencyKey) {
      const existing = await prisma.order.findUnique({ where: { idempotencyKey: parsedIdempotencyKey } });
      if (existing) {
        if (computedRequestHash && existing.requestHash && existing.requestHash !== computedRequestHash) {
          return Response.json({ success: false, error: 'Idempotency key was used for another request.' }, { status: 409 });
        }
        return Response.json({ success: true, orderId: existing.id });
      }
    }
    if (error instanceof z.ZodError) {
      return Response.json({ success: false, error: error.issues[0]?.message || 'Invalid order details.' }, { status: 400 });
    }
    if (error instanceof SyntaxError) {
      return Response.json({ success: false, error: 'Malformed JSON request.' }, { status: 400 });
    }
    if (error instanceof OrderLimitError) {
      const { code, limit, difference } = error.violation;
      return Response.json({
        success: false,
        code,
        limit,
        difference,
        error: code === 'ORDER_BELOW_MINIMUM'
          ? `The minimum order is ${limit} MAD.`
          : `The maximum order is ${limit} MAD.`,
      }, { status: 400 });
    }
    if (error instanceof Error && error.message === 'PRODUCT_UNAVAILABLE') {
      return Response.json({ success: false, error: 'One or more products are no longer available.' }, { status: 409 });
    }
    if (error instanceof Error && error.message.startsWith('OUT_OF_STOCK:')) {
      return Response.json({ success: false, error: `${error.message.slice(13)} does not have enough stock.` }, { status: 409 });
    }
    console.error('Checkout failed:', error);
    return Response.json({ success: false, error: 'We could not place the order. Please try again.' }, { status: 500 });
  }
}
