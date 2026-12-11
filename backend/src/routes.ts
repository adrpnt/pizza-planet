import { Router } from "express";
import multer from "multer";

import uploadConfig from "./configs/multer.ts";

import { isAdmin } from "./middlewares/isAdmin.ts";
import { isAuthenticated } from "./middlewares/isAuthenticated.ts";
import { sessionRateLimiter } from "./middlewares/sessionRateLimiter.ts";
import { validateSchema } from "./middlewares/validateSchema.ts";

import { authUserSchema, createUserSchema } from "./schemas/userSchema.ts";
import { createCategorySchema } from "./schemas/categorySchema.ts";
import {
  createProductSchema,
  listProductsSchema,
  disableProductSchema,
  listProductsByCategorySchema,
} from "./schemas/productSchema.ts";
import {
  createOrderSchema,
  listOrdersSchema,
  orderParamsSchema,
  addItemSchema,
  removeItemSchema,
} from "./schemas/orderSchema.ts";

import { UserController } from "./controllers/UserController.ts";
import { CategoryController } from "./controllers/CategoryController.ts";
import { ProductController } from "./controllers/ProductController.ts";
import { OrderController } from "./controllers/OrderController.ts";

const router = Router();
const upload = multer(uploadConfig);

const userController = new UserController();
const categoryController = new CategoryController();
const productController = new ProductController();
const orderController = new OrderController();

router.post("/users", validateSchema(createUserSchema), userController.store);

router.post(
  "/session",
  sessionRateLimiter,
  validateSchema(authUserSchema),
  userController.auth,
);

router.get("/me", isAuthenticated, userController.show);

router.get("/categories", isAuthenticated, categoryController.index);

router.post(
  "/categories",
  isAuthenticated,
  isAdmin,
  validateSchema(createCategorySchema),
  categoryController.store,
);

router.get(
  "/products",
  isAuthenticated,
  validateSchema(listProductsSchema),
  productController.index,
);

router.get(
  "/categories/:category_id/products",
  isAuthenticated,
  validateSchema(listProductsByCategorySchema),
  productController.indexByCategory,
);

router.post(
  "/products",
  isAuthenticated,
  isAdmin,
  upload.single("image"),
  validateSchema(createProductSchema),
  productController.store,
);

router.delete(
  "/products/:product_id",
  isAuthenticated,
  isAdmin,
  validateSchema(disableProductSchema),
  productController.destroy,
);

router.get(
  "/orders",
  isAuthenticated,
  validateSchema(listOrdersSchema),
  orderController.index,
);

router.post(
  "/orders",
  isAuthenticated,
  validateSchema(createOrderSchema),
  orderController.store,
);

router.get(
  "/orders/:order_id",
  isAuthenticated,
  validateSchema(orderParamsSchema),
  orderController.show,
);

router.post(
  "/orders/:order_id/items",
  isAuthenticated,
  validateSchema(addItemSchema),
  orderController.addItem,
);

router.delete(
  "/orders/:order_id/items/:item_id",
  isAuthenticated,
  validateSchema(removeItemSchema),
  orderController.removeItem,
);

router.patch(
  "/orders/:order_id/send",
  isAuthenticated,
  validateSchema(orderParamsSchema),
  orderController.send,
);

router.patch(
  "/orders/:order_id/finish",
  isAuthenticated,
  validateSchema(orderParamsSchema),
  orderController.finish,
);

router.delete(
  "/orders/:order_id",
  isAuthenticated,
  validateSchema(orderParamsSchema),
  orderController.destroy,
);

export { router };
