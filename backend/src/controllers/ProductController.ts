import { type Request, type Response } from "express";

import { Product } from "../models/Product.ts";
import { AppError } from "../errors/AppError.ts";

class ProductController {
  async index(req: Request, res: Response) {
    const disabled =
      req.query.disabled === undefined
        ? undefined
        : req.query.disabled === "true";

    const productModel = new Product();
    const products = await productModel.list(disabled);

    res.json({ message: "Products retrieved", data: products });
  }

  async indexByCategory(req: Request, res: Response) {
    const category_id = req.params.category_id as string;

    const productModel = new Product();
    const products = await productModel.listByCategory(category_id);

    res.json({ message: "Products retrieved", data: products });
  }

  async store(req: Request, res: Response) {
    const { name, price, description, category_id } = req.body;
    const image = req.file;

    if (!image) {
      throw new AppError("Image file is required", 400);
    }

    const productModel = new Product();
    const product = await productModel.create({
      name,
      price: parseInt(price),
      description,
      image_buffer: image.buffer,
      image_name: image.originalname,
      category_id,
    });

    res.json({ message: "Product created", data: product });
  }

  async destroy(req: Request, res: Response) {
    const product_id = req.params.product_id as string;

    const productModel = new Product();
    const product = await productModel.disable(product_id);

    res.json({ message: "Product disabled", data: product });
  }
}

export { ProductController };
