import { z } from "zod";

const orderIdParam = z.string({
  message: "The order_id param is required and must be a string",
});

const createOrderSchema = z.object({
  body: z.object({
    table: z
      .int({ message: "The table field is required and must be an integer" })
      .positive({ message: "The table field must be greater than 0" }),
    name: z
      .string({ message: "The name field is required and must be a string" })
      .min(1, { message: "The name field must not be empty" }),
  }),
});

const listOrdersSchema = z.object({
  query: z.object({
    draft: z
      .enum(["true", "false"], {
        message: "The draft query param must be 'true' or 'false'",
      })
      .optional(),
  }),
});

const orderParamsSchema = z.object({
  params: z.object({
    order_id: orderIdParam,
  }),
});

const addItemSchema = z.object({
  params: z.object({
    order_id: orderIdParam,
  }),
  body: z.object({
    product_id: z
      .string({
        message: "The product_id field is required and must be a string",
      })
      .min(1, { message: "The product_id field must not be empty" }),
    amount: z
      .int({ message: "The amount field is required and must be an integer" })
      .positive({ message: "The amount field must be greater than 0" }),
  }),
});

const removeItemSchema = z.object({
  params: z.object({
    order_id: orderIdParam,
    item_id: z.string({
      message: "The item_id param is required and must be a string",
    }),
  }),
});

export {
  createOrderSchema,
  listOrdersSchema,
  orderParamsSchema,
  addItemSchema,
  removeItemSchema,
};
