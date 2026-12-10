import { type Request } from "express";
import multer from "multer";

import { AppError } from "../errors/AppError.ts";

// Usar o memoryStorage pra manter o arquivo em memoria e enviar diretamente para o cloudinary...
export default {
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 4 * 1024 * 1024, // 4mb
  },
  fileFilter: (
    _req: Request,
    file: Express.Multer.File,
    cb: (error: Error | null, acceptFile?: boolean) => void,
  ) => {
    const allowedMimeTypes = ["image/jpeg", "image/jpg", "image/png"];

    if (allowedMimeTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new AppError("Invalid file format, please use only JPG, JPEG, or PNG.", 400));
    }
  },
};
