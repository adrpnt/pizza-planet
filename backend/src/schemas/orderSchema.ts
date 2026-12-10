import { z } from "zod";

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
      .string()
      .optional()
      .refine((value) => value === "true" || value === "false", {
        message: "The draft field must be either 'true' or 'false'",
      }),
  }),
});

export { createOrderSchema, listOrdersSchema };
