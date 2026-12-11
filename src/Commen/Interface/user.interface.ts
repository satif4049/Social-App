import { Types } from "mongoose";
import { genderEnum, providersEnum, roleEnum } from "../Types/Enum/all.enums.js";

export interface IUser extends Document {
  _id: Types.ObjectId;
  firstName: string;
  lastName: string;
  email: string;
  phone: string ;
  password: string;
  gender: genderEnum;
  role: roleEnum;
  age?: number | undefined;
  googleSub: string;
  isEmailVerivcation: boolean;
  isPrivate:boolean,
  providers: providersEnum;
  profilePicture: string;
  coverPicture: [string];
  fcmToken?:string
}