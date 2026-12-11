import { z } from "zod";
import {
  createDocument,
  type ZodOpenApiResponseObject,
  type ZodOpenApiPathsObject,
} from "zod-openapi";

import { authUserSchema, createUserSchema } from "../schemas/userSchema.ts";
import { createCategorySchema } from "../schemas/categorySchema.ts";
import {
  createProductSchema,
  listProductsSchema,
  disableProductSchema,
  listProductsByCategorySchema,
} from "../schemas/productSchema.ts";
import {
  createOrderSchema,
  listOrdersSchema,
  orderParamsSchema,
  addItemSchema,
  removeItemSchema,
} from "../schemas/orderSchema.ts";

import {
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
} from "./responseSchemas.ts";

const ok = (message: string, data: z.ZodType): ZodOpenApiResponseObject => ({
  description: message,
  content: {
    "application/json": {
      schema: z.object({
        message: z.string().meta({ example: message }),
        data,
      }),
    },
  },
});

const error = (description: string): ZodOpenApiResponseObject => ({
  description,
  content: { "application/json": { schema: appErrorSchema } },
});

const badRequest = (description: string): ZodOpenApiResponseObject => ({
  description: `Erro de validação ou ${description}`,
  content: {
    "application/json": {
      schema: z.union([validationErrorSchema, appErrorSchema]),
    },
  },
});

const invalid: ZodOpenApiResponseObject = {
  description: "Erro de validação",
  content: { "application/json": { schema: validationErrorSchema } },
};

const unauthorized = error("Token ausente ou inválido");
const forbidden = error("Acesso negado: requer usuário ADMIN");

const json = (schema: z.ZodType) => ({
  content: { "application/json": { schema } },
});

const paths: ZodOpenApiPathsObject = {
  "/users": {
    post: {
      tags: ["Usuários"],
      summary: "Criar usuário",
      description: "Cria um usuário com role STAFF.",
      security: [],
      requestBody: json(createUserSchema.shape.body),
      responses: {
        200: ok("User created", userSchema),
        400: invalid,
        409: error("User already exists"),
      },
    },
  },
  "/session": {
    post: {
      tags: ["Usuários"],
      summary: "Login",
      description:
        "Retorna o token JWT. Limite de 10 tentativas a cada 15 minutos por IP.",
      security: [],
      requestBody: json(authUserSchema.shape.body),
      responses: {
        200: ok("User logged in", sessionSchema),
        400: invalid,
        401: error("Wrong password"),
        404: error("User not exists"),
        429: error("Too many login attempts, please try again later"),
      },
    },
  },
  "/me": {
    get: {
      tags: ["Usuários"],
      summary: "Dados do usuário logado",
      responses: {
        200: ok("User retrieved", userSchema),
        401: unauthorized,
        404: error("User not exists"),
      },
    },
  },
  "/categories": {
    get: {
      tags: ["Categorias"],
      summary: "Listar categorias",
      description: "Ordenadas por nome.",
      responses: {
        200: ok("Categories retrieved", z.array(categorySchema)),
        401: unauthorized,
      },
    },
    post: {
      tags: ["Categorias"],
      summary: "Criar categoria (ADMIN)",
      requestBody: json(createCategorySchema.shape.body),
      responses: {
        200: ok("Category created", categorySchema),
        400: invalid,
        401: unauthorized,
        403: forbidden,
        409: error("Category already exists"),
      },
    },
  },
  "/categories/{category_id}/products": {
    get: {
      tags: ["Produtos"],
      summary: "Listar produtos de uma categoria",
      description: "Inclui produtos desabilitados. Ordenados por nome.",
      requestParams: { path: listProductsByCategorySchema.shape.params },
      responses: {
        200: ok("Products retrieved", z.array(productSchema)),
        401: unauthorized,
        404: error("Category does not exist"),
      },
    },
  },
  "/products": {
    get: {
      tags: ["Produtos"],
      summary: "Listar produtos",
      description:
        "Sem o filtro `disabled`, lista todos os produtos. Ordenados por nome.",
      requestParams: { query: listProductsSchema.shape.query },
      responses: {
        200: ok("Products retrieved", z.array(productSchema)),
        400: invalid,
        401: unauthorized,
      },
    },
    post: {
      tags: ["Produtos"],
      summary: "Criar produto com imagem (ADMIN)",
      description:
        "Imagem JPG, JPEG ou PNG de até 4 MB, enviada ao Cloudinary. `price` em centavos.",
      requestBody: {
        content: {
          "multipart/form-data": {
            schema: createProductSchema.shape.body.extend({ image: z.file() }),
          },
        },
      },
      responses: {
        200: ok("Product created", createdProductSchema),
        400: badRequest("imagem ausente ou em formato inválido"),
        401: unauthorized,
        403: forbidden,
        404: error("Category does not exist"),
        500: error("Error uploading image"),
      },
    },
  },
  "/products/{product_id}": {
    delete: {
      tags: ["Produtos"],
      summary: "Desabilitar produto (ADMIN)",
      description: "Soft delete: apenas marca `disabled = true`.",
      requestParams: { path: disableProductSchema.shape.params },
      responses: {
        200: ok("Product disabled", productSchema),
        401: unauthorized,
        403: forbidden,
        404: error("Product not exists"),
      },
    },
  },
  "/orders": {
    get: {
      tags: ["Pedidos"],
      summary: "Listar pedidos",
      description:
        "Sem o filtro `draft`, lista os pedidos já enviados (`draft = false`).",
      requestParams: { query: listOrdersSchema.shape.query },
      responses: {
        200: ok("Orders retrieved", z.array(orderWithItemsSchema)),
        400: invalid,
        401: unauthorized,
      },
    },
    post: {
      tags: ["Pedidos"],
      summary: "Criar pedido",
      description: "O pedido nasce como rascunho (`draft = true`).",
      requestBody: json(createOrderSchema.shape.body),
      responses: {
        200: ok("Order created", orderSchema),
        400: invalid,
        401: unauthorized,
      },
    },
  },
  "/orders/{order_id}": {
    get: {
      tags: ["Pedidos"],
      summary: "Detalhes do pedido",
      requestParams: { path: orderParamsSchema.shape.params },
      responses: {
        200: ok("Order retrieved", orderWithItemsSchema),
        401: unauthorized,
        404: error("Order not exists"),
      },
    },
    delete: {
      tags: ["Pedidos"],
      summary: "Deletar pedido",
      description: "Só pedidos em rascunho. Os itens são removidos junto.",
      requestParams: { path: orderParamsSchema.shape.params },
      responses: {
        200: ok("Order deleted", orderSchema),
        400: error("Order already sent"),
        401: unauthorized,
        404: error("Order not exists"),
      },
    },
  },
  "/orders/{order_id}/items": {
    post: {
      tags: ["Pedidos"],
      summary: "Adicionar item ao pedido",
      description:
        "Só pedidos em rascunho. Se o produto já está no pedido, soma a quantidade.",
      requestParams: { path: addItemSchema.shape.params },
      requestBody: json(addItemSchema.shape.body),
      responses: {
        200: ok("Item added to order", itemSchema),
        400: badRequest("Order already sent / Product is disabled"),
        401: unauthorized,
        404: error("Order not exists / Product not exists"),
      },
    },
  },
  "/orders/{order_id}/items/{item_id}": {
    delete: {
      tags: ["Pedidos"],
      summary: "Remover item do pedido",
      description:
        "Só pedidos em rascunho. O item precisa pertencer ao pedido.",
      requestParams: { path: removeItemSchema.shape.params },
      responses: {
        200: ok("Item removed from order", itemSchema),
        400: error("Order already sent"),
        401: unauthorized,
        404: error("Order not exists / Item not exists"),
      },
    },
  },
  "/orders/{order_id}/send": {
    patch: {
      tags: ["Pedidos"],
      summary: "Enviar pedido para a cozinha",
      description: "Marca `draft = false`. Exige rascunho com ao menos 1 item.",
      requestParams: { path: orderParamsSchema.shape.params },
      responses: {
        200: ok("Order sent", orderSchema),
        400: error("Order already sent / Order has no items"),
        401: unauthorized,
        404: error("Order not exists"),
      },
    },
  },
  "/orders/{order_id}/finish": {
    patch: {
      tags: ["Pedidos"],
      summary: "Finalizar pedido",
      description: "Marca `status = true`. Exige pedido enviado e pendente.",
      requestParams: { path: orderParamsSchema.shape.params },
      responses: {
        200: ok("Order finished", orderSchema),
        400: error("Order has not been sent yet / Order already finished"),
        401: unauthorized,
        404: error("Order not exists"),
      },
    },
  },
};

const openApiDocument = createDocument({
  openapi: "3.1.0",
  info: {
    title: "Pizza Planet API",
    version: "1.0.0",
    description:
      "API do sistema da pizzaria. Faça login em `POST /session` e use o token no botão Authorize.",
  },
  servers: [{ url: `http://localhost:${process.env.PORT || 3333}` }],
  security: [{ bearerAuth: [] }],
  components: {
    securitySchemes: {
      bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
    },
  },
  paths,
});

export { openApiDocument };
