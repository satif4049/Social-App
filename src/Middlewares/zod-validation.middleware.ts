
import { NextFunction , Request ,Response} from "express";
import { ZodType } from "zod";
import { BadRequestException } from "../Commen/Error/exception.error.js";
type schemaType = ZodType;
export const validationMiddleWare= (schema:schemaType)=>{

    return (req:Request , res :Response, next:NextFunction):void=>{

         const validationResult = schema.safeParse({
           body: req.body,
           params:req.params,
           query :req.query,
           
          //  file:req.files ??[],
         });
           if (!validationResult.success) {
            throw new BadRequestException(
              "Validation Error",
              validationResult.error.issues,
            );
           }
           req.validateData = validationResult.data
            next()
        
    } 
}