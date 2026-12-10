import { z } from "zod";

const createProductSchema = z.object({
  body: z.object({
    name: z
      .string({ message: "The name field is required and must be a string" })
      .min(5, { message: "The name field must contain at least 5 letters" }),
    price: z
      .string({ message: "The price field is required and must be a string" })
      .regex(/^\d+$/, {
        message: "The price field must contain only numbers",
      }),
    description: z
      .string({
        message: "The description field is required and must be a string",
      })
      .min(10, {
        message: "The description field must contain at least 10 letters",
      }),
    category_id: z.string({
      message: "The categoryId field is required and must be a string",
    }),
  }),
});

const listProductsSchema = z.object({
  query: z.object({
    disabled: z
      .enum(["true", "false"], {
        message: "The disabled query param must be 'true' or 'false'",
      })
      .optional(),
  }),
});

const disableProductSchema = z.object({
  params: z.object({
    product_id: z.string({
      message: "The product_id param is required and must be a string",
    }),
  }),
});

const listProductsByCategorySchema = z.object({
  query: z.object({
    category_id: z.string({
      message: "The category_id query param is required and must be a string",
    }),
  }),
});

export {
  createProductSchema,
  listProductsSchema,
  disableProductSchema,
  listProductsByCategorySchema,
};
