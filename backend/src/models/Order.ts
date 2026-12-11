import prismaClient from "../prisma/index.ts";
import { type Prisma } from "../generated/prisma/client.ts";

import { AppError } from "../errors/AppError.ts";
import { type OrderType, type OrderListType } from "../types/OrderType.ts";

const orderSelect = {
  id: true,
  table: true,
  name: true,
  status: true,
  draft: true,
  createdAt: true,
} satisfies Prisma.OrderSelect;

const itemSelect = {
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
} satisfies Prisma.ItemSelect;

class Order {
  async list({ draft }: OrderListType) {
    const orders = await prismaClient.order.findMany({
      where: {
        draft: draft ?? false,
      },
      select: {
        ...orderSelect,
        items: { select: itemSelect },
      },
      orderBy: { createdAt: "desc" },
    });

    return orders;
  }

  async detail(orderId: string) {
    const order = await prismaClient.order.findUnique({
      where: { id: orderId },
      select: {
        ...orderSelect,
        items: { select: itemSelect, orderBy: { createdAt: "asc" } },
      },
    });

    if (!order) {
      throw new AppError("Order not exists", 404);
    }

    return order;
  }

  async create({ table, name }: OrderType) {
    const order = await prismaClient.order.create({
      data: {
        table,
        name,
      },
      select: orderSelect,
    });

    return order;
  }
}

export { Order };
