import * as zod from "zod"
import { signup } from "./auth.validation.js";
// export interface IsignUPBody{
//     firstName:string,
//     lastName:string,
//     email:string
//     password:string,
//     confirmPassword:string,
//     phone:string

// }


export type signUPBody = zod.infer<typeof signup>