import {Request, Response, NextFunction } from "express";
import { UnAuthorizedException } from "../Commen/Error/exception.error.js";


export const authorize = (allowedRole:string[])=>{
    return (req :Request, res :Response, next:NextFunction)=>{
       
        const loginUserRole = req.authUser?.role;
        if (!loginUserRole || !allowedRole.includes(loginUserRole)) 
                throw new UnAuthorizedException("User Not Authorized To Access This Resource",);
        
        next()
    }
    
}

/**
*user login -- token
* token - authentication middleware - user profile - user data - req-authUser[role]
* loginUserRole = req-authUser.role
* 
* allowedRole = ["admin" , "user"] --- dynamic
*/
