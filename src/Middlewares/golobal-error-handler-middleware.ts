

import {NextFunction  ,  Request ,  Response} from "express";
import { Ierror } from "../Commen/Interface/error.inerface.js";

const globalErrorHandler = (err:Ierror, req :Request, res:Response, next:NextFunction) => {
  const status = err.status || 500;
  console.error(err.stack);
  return res.status(status).json({
    err_Message: err.message || "Internal Server Error",
    stack: err.stack,
    cause:err.cause
  });
};


export default globalErrorHandler;