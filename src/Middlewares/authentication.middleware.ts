import type { Request, Response, NextFunction } from "express";

import { tokenTypeEnum } from "../Commen/Types/Enum/all.enums.js";
import { BadRequestException } from "../Commen/Error/exception.error.js";
import tokenServices from "../Commen/Services/token.services.js";

export const bearerAuth = async ({
  req,
  tokenType = tokenTypeEnum.Access_Token,
}: {
  req: Request;
  tokenType: tokenTypeEnum;
}) => {
  const authorization = req.headers.authorization;

  if (!authorization) {
    throw new BadRequestException("Authorization header is missing");
  }
  const [prefix, token] = authorization.split(" ");
  if (prefix !== "Bearer" || !token) {
    throw new BadRequestException("Invalid Authorization header format");
  }

  const { user, tokenData } = await tokenServices.decodeToken({
    token,
    tokenType,
  });

  req.authUser = user;
  
  req.accessTokenData = tokenData;
};

export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  if (!req.headers["authorization"])
    throw new BadRequestException("Authorization header is missing");
  await bearerAuth({ req, tokenType: tokenTypeEnum.Access_Token });
  next();
};
