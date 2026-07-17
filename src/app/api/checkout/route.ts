import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, phone, address, city, notes, items } = body;

    if (!name || !phone || !address || !city || !items || items.length === 0) {
      return NextResponse.json({ success: false, error: 'Missing required fields' }, { status: 400 });
    }

    // Securely fetch correct prices from the DB
    const productIds = items.map((item: { id: string }) => item.id);
    const dbProducts = await prisma.product.findMany({
      where: { id: { in: productIds } },
      select: { id: true, price: true }
    });

    let secureTotalAmount = 0;
    const orderItems = items.map((item: { id: string, quantity: number }) => {
      const product = dbProducts.find(p => p.id === item.id);
      if (!product) throw new Error(`Product ${item.id} not found`);
      
      secureTotalAmount += product.price * item.quantity;

      return {
        productId: item.id,
        quantity: item.quantity,
        priceAtOrder: product.price
      };
    });

    const order = await prisma.order.create({
      data: {
        customerName: name,
        customerPhone: phone,
        customerAddress: address,
        city,
        notes,
        totalAmount: secureTotalAmount,
        status: 'PENDING',
        paymentMethod: 'COD',
        paymentStatus: 'UNPAID',
        items: {
          create: orderItems
        }
      }
    });

    return NextResponse.json({ success: true, orderId: order.id });
  } catch (error: unknown) {
    console.error('Checkout error:', error);
    return NextResponse.json({ success: false, error: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 });
  }
}
