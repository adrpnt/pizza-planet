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

export { createOrderSchema, listOrdersSchema, orderParamsSchema };
