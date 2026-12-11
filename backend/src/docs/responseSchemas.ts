import { z } from "zod";

const id = z.uuid();
const createdAt = z.iso.datetime();

const userSchema = z
  .object({
    id,
    name: z.string(),
    email: z.email(),
    role: z.enum(["STAFF", "ADMIN"]),
    createdAt,
  })
  .meta({ id: "User" });

const sessionSchema = z
  .object({
    id,
    name: z.string(),
    email: z.email(),
    role: z.enum(["STAFF", "ADMIN"]),
    token: z.string().meta({ description: "JWT válido por 30 dias" }),
  })
  .meta({ id: "Session" });

const categorySchema = z
  .object({
    id,
    name: z.string(),
    createdAt,
  })
  .meta({ id: "Category" });

const productSchema = z
  .object({
    id,
    name: z.string(),
    price: z.int().meta({ description: "Preço em centavos" }),
    description: z.string(),
    banner: z.url().meta({ description: "URL da imagem no Cloudinary" }),
    disabled: z.boolean(),
    category_id: id,
    createdAt,
  })
  .meta({ id: "Product" });

const createdProductSchema = productSchema
  .omit({ disabled: true })
  .meta({ id: "CreatedProduct" });

const itemSchema = z
  .object({
    id,
    amount: z.int(),
    product: productSchema.pick({
      id: true,
      name: true,
      description: true,
      price: true,
      banner: true,
    }),
  })
  .meta({ id: "Item" });

const orderSchema = z
  .object({
    id,
    table: z.int(),
    name: z.string().nullable(),
    status: z
      .boolean()
      .meta({ description: "false = pendente, true = pronto" }),
    draft: z
      .boolean()
      .meta({ description: "true = rascunho, false = enviado à cozinha" }),
    createdAt,
  })
  .meta({ id: "Order" });

const orderWithItemsSchema = orderSchema
  .extend({ items: z.array(itemSchema) })
  .meta({ id: "OrderWithItems" });

const appErrorSchema = z
  .object({
    message: z.string(),
    stack: z
      .string()
      .optional()
      .meta({ description: "Presente apenas com NODE_ENV=development" }),
  })
  .meta({ id: "AppError" });

const validationErrorSchema = z
  .object({
    error: z.literal("Validation error"),
    details: z.array(
      z.object({
        field: z.string().meta({ example: "body.amount" }),
        message: z.string(),
      }),
    ),
  })
  .meta({ id: "ValidationError" });

export {
  userSchema,
  sessionSchema,
  categorySchema,
  productSchema,
  createdProductSchema,
  itemSchema,
  orderSchema,
  orderWithItemsSchema,
  appErrorSchema,
  validationErrorSchema,
};
