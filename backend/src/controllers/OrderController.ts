import { type Request, type Response } from "express";

import { Order } from "../models/Order.ts";

class OrderController {
  async index(req: Request, res: Response) {
    const draft = req.query?.draft === "true" ? true : false;

    const orderModel = new Order();
    const orders = await orderModel.list({ draft });

    res.json({ message: "Orders retrieved", data: orders });
  }

  async show(req: Request, res: Response) {
    const order_id = req.params.order_id as string;

    const orderModel = new Order();
    const order = await orderModel.detail(order_id);

    res.json({ message: "Order retrieved", data: order });
  }

  async store(req: Request, res: Response) {
    const { table, name } = req.body;

    const orderModel = new Order();
    const order = await orderModel.create({ table, name });

    res.json({ message: "Order created", data: order });
  }

  async addItem(req: Request, res: Response) {
    const order_id = req.params.order_id as string;
    const { product_id, amount } = req.body;

    const orderModel = new Order();
    const item = await orderModel.addItem({ order_id, product_id, amount });

    res.json({ message: "Item added to order", data: item });
  }

  async removeItem(req: Request, res: Response) {
    const order_id = req.params.order_id as string;
    const item_id = req.params.item_id as string;

    const orderModel = new Order();
    const item = await orderModel.removeItem({ order_id, item_id });

    res.json({ message: "Item removed from order", data: item });
  }

  async send(req: Request, res: Response) {
    const order_id = req.params.order_id as string;

    const orderModel = new Order();
    const order = await orderModel.send(order_id);

    res.json({ message: "Order sent", data: order });
  }

  async finish(req: Request, res: Response) {
    const order_id = req.params.order_id as string;

    const orderModel = new Order();
    const order = await orderModel.finish(order_id);

    res.json({ message: "Order finished", data: order });
  }

  async destroy(req: Request, res: Response) {
    const order_id = req.params.order_id as string;

    const orderModel = new Order();
    const order = await orderModel.delete(order_id);

    res.json({ message: "Order deleted", data: order });
  }
}

export { OrderController };
