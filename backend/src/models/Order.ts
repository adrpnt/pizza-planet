import prismaClient from "../prisma/index.ts";

import { type OrderType } from "../types/OrderType.ts";

class Order {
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
