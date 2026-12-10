import { Readable } from "node:stream";
import { type UploadApiResponse } from "cloudinary";
import { type ProductType } from "../types/ProductType.ts";

import prismaClient from "../prisma/index.ts";
import cloudinary from "../configs/cloudinary.ts";

import { AppError } from "../errors/AppError.ts";

class Product {
  async list(disabled?: boolean) {
    const products = await prismaClient.product.findMany({
      where: disabled === undefined ? {} : { disabled },
      select: {
        id: true,
        name: true,
        price: true,
        description: true,
        banner: true,
        disabled: true,
        category_id: true,
        createdAt: true,
      },
      orderBy: { name: "asc" },
    });

    return products;
  }

  async listByCategory(categoryId: string) {
    const categoryExists = await prismaClient.category.findUnique({
      where: { id: categoryId },
    });

    if (!categoryExists) {
      throw new AppError("Category does not exist", 404);
    }

    const products = await prismaClient.product.findMany({
      where: { category_id: categoryId },
      select: {
        id: true,
        name: true,
        price: true,
        description: true,
        banner: true,
        disabled: true,
        category_id: true,
        createdAt: true,
      },
      orderBy: { name: "asc" },
    });

    return products;
  }

  async create({
    name,
    price,
    description,
    image_buffer,
    image_name,
    category_id,
  }: ProductType) {
    const categoryAlreadyExists = await prismaClient.category.findFirst({
      where: { id: category_id },
    });

    if (!categoryAlreadyExists) {
      throw new AppError("Category does not exist", 404);
    }

    let bannerUrl: string;

    try {
      const result = await new Promise<UploadApiResponse | undefined>(
        (resolve, reject) => {
          const uploadStream = cloudinary.uploader.upload_stream(
            {
              folder: "products",
              resource_type: "image",
              public_id: `${Date.now()}-${image_name.split(".")[0]}`,
            },
            (error, result) => {
              if (error) reject(error);
              else resolve(result);
            },
          );

          const bufferStream = Readable.from(image_buffer);
          bufferStream.pipe(uploadStream);
        },
      );

      bannerUrl = result?.secure_url || "";
    } catch {
      throw new AppError("Error uploading image", 500);
    }

    const product = await prismaClient.product.create({
      data: {
        name,
        price,
        description,
        banner: bannerUrl,
        category_id,
      },
      select: {
        id: true,
        name: true,
        price: true,
        description: true,
        banner: true,
        category_id: true,
        createdAt: true,
      },
    });

    return product;
  }

  async disable(productId: string) {
    const productExists = await prismaClient.product.findUnique({
      where: { id: productId },
    });

    if (!productExists) {
      throw new AppError("Product not exists", 404);
    }

    const product = await prismaClient.product.update({
      where: { id: productId },
      data: { disabled: true },
      select: {
        id: true,
        name: true,
        price: true,
        description: true,
        banner: true,
        disabled: true,
        category_id: true,
        createdAt: true,
      },
    });

    return product;
  }
}

export { Product };
