import { Request } from 'express';
import { IUser } from '../Interface/user.interface.js';
import { Jwt, JwtPayload } from 'jsonwebtoken';
declare module "express-serve-static-core"{
    interface Request {
      validateData: any;
      authUser: IUser;
      accessTokenData?: string | JwtPayload | Jwt;
    }
}