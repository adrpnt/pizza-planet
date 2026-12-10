import { type Request, type Response } from "express";

import { Category } from "../models/Category.ts";

class CategoryController {
  async index(_req: Request, res: Response) {
    const categoryModel = new Category();
    const categories = await categoryModel.list();

    res.json({ message: "Categories retrieved", data: categories });
  }

  async store(req: Request, res: Response) {
    const { name } = req.body;
    const categoryModel = new Category();
    const category = await categoryModel.create({ name });

    res.json({ message: "Category created", data: category });
  }
}

export { CategoryController };
