import prismaClient from "../prisma/index.ts";
import { type Prisma } from "../generated/prisma/client.ts";

import { AppError } from "../errors/AppError.ts";
import {
  type OrderType,
  type OrderListType,
  type OrderAddItemType,
  type OrderRemoveItemType,
} from "../types/OrderType.ts";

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

  async addItem({ order_id, product_id, amount }: OrderAddItemType) {
    await this.findDraftOrder(order_id);

    const product = await prismaClient.product.findUnique({
      where: { id: product_id },
    });

    if (!product) {
      throw new AppError("Product not exists", 404);
    }

    if (product.disabled) {
      throw new AppError("Product is disabled", 400);
    }

    const itemAlreadyExists = await prismaClient.item.findFirst({
      where: { order_id, product_id },
    });

    if (itemAlreadyExists) {
      const item = await prismaClient.item.update({
        where: { id: itemAlreadyExists.id },
        data: { amount: { increment: amount } },
        select: itemSelect,
      });

      return item;
    }

    const item = await prismaClient.item.create({
      data: { order_id, product_id, amount },
      select: itemSelect,
    });

    return item;
  }

  async removeItem({ order_id, item_id }: OrderRemoveItemType) {
    await this.findDraftOrder(order_id);

    const itemExists = await prismaClient.item.findFirst({
      where: { id: item_id, order_id },
    });

    if (!itemExists) {
      throw new AppError("Item not exists", 404);
    }

    const item = await prismaClient.item.delete({
      where: { id: item_id },
      select: itemSelect,
    });

    return item;
  }

  async send(orderId: string) {
    await this.findDraftOrder(orderId);

    const itemsCount = await prismaClient.item.count({
      where: { order_id: orderId },
    });

    if (itemsCount === 0) {
      throw new AppError("Order has no items", 400);
    }

    const order = await prismaClient.order.update({
      where: { id: orderId },
      data: { draft: false },
      select: orderSelect,
    });

    return order;
  }

  async finish(orderId: string) {
    const orderExists = await prismaClient.order.findUnique({
      where: { id: orderId },
    });

    if (!orderExists) {
      throw new AppError("Order not exists", 404);
    }

    if (orderExists.draft) {
      throw new AppError("Order has not been sent yet", 400);
    }

    if (orderExists.status) {
      throw new AppError("Order already finished", 400);
    }

    const order = await prismaClient.order.update({
      where: { id: orderId },
      data: { status: true },
      select: orderSelect,
    });

    return order;
  }

  async delete(orderId: string) {
    await this.findDraftOrder(orderId);

    const order = await prismaClient.order.delete({
      where: { id: orderId },
      select: orderSelect,
    });

    return order;
  }

  private async findDraftOrder(orderId: string) {
    const order = await prismaClient.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      throw new AppError("Order not exists", 404);
    }

    if (!order.draft) {
      throw new AppError("Order already sent", 400);
    }

    return order;
  }
}

export { Order };
