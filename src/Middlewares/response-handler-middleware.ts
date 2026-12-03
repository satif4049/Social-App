
import  { NextFunction , Request , Response} from "express"
import { Iresponse } from "../Commen/Interface/response.interface.js"

export const responseFormatter =(handler:Function)=>{
   return async (req:Request , res :Response, next:NextFunction)=>{
       const {message=true ,status=200, data=undefined, extra =undefined } :Iresponse =  await handler(req ,res ,next) ||{}
       if (res.headersSent) return ;
       return res.status(status).json({
        message, status,data , extra
       })
   }
}