import { type Request, type Response } from "express";

import { Order } from "../models/Order.ts";

class OrderController {
  async store(req: Request, res: Response) {
    const { table, name } = req.body;

    const orderModel = new Order();
    const order = await orderModel.create({ table, name });

    res.json({ message: "Order created", data: order });
  }
}

export { OrderController };
