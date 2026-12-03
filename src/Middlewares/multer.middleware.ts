import multer, { FileFilterCallback } from "multer";
import type { Request } from "express";

import crypto from "node:crypto"
import { allowedExtension } from "../Commen/Types/Enum/all.enums.js";
import { BadRequestException } from "../Commen/Error/exception.error.js";



    // validate if destination is exist
    
// storage section [diskStorage]
    const storage = multer.diskStorage({
      filename: function (req, file, cp) {
        const suffix = crypto.randomBytes(16).toString("hex") + Date.now();
        cp(null , `${suffix} ___ ${file.originalname}`)
      },
    });

    const fileFilter = function (
      req: Request,
      file: Express.Multer.File,
      cp: FileFilterCallback,
    ) {
      const [fileType, inputFileExtension] = file.mimetype.split("/");
      const fileTpyeInput = fileType as keyof typeof allowedExtension;
      const fileExtension = allowedExtension[fileTpyeInput];

      if (!inputFileExtension) {
        throw new BadRequestException("inputFileExtension is missing");
      }

      if (fileExtension?.includes(inputFileExtension)) {
        cp(null, true);
      } else {
        cp(new BadRequestException("Invalid File Extension"));
      }
    };

   export const multerUpload  = multer({fileFilter , storage})
