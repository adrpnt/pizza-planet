import prismaClient from "../prisma/index.ts";

import { type OrderType, type OrderListType } from "../types/OrderType.ts";

class Order {
  async list({ draft }: OrderListType) {
    const orders = await prismaClient.order.findMany({
      where: {
        draft: draft ?? false,
      },
      select: {
        id: true,
        table: true,
        name: true,
        status: true,
        draft: true,
        createdAt: true,
        items: {
          select: {
            id: true,
            amount: true,
            product: {
              select: {
                id: true,
                name: true,
                description: true,
                price: true,
                banner: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return orders;
  }

  async create({ table, name }: OrderType) {
    const order = await prismaClient.order.create({
      data: {
        table,
        name,
      },
      select: {
        id: true,
        table: true,
        name: true,
        status: true,
        draft: true,
        createdAt: true,
      },
    });

    return order;
  }
}

export { Order };
