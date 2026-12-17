
import {
  Jwt,
  JwtPayload,
  PrivateKey,
  PublicKey,
  Secret,
  SignOptions,
  VerifyOptions,
} from "jsonwebtoken";
import { followStatus, roleEnum, tokenTypeEnum } from "./Enum/all.enums.js";
import { Types } from "mongoose";


export interface IGenerateTokenPayload {
  payload: string | object | Buffer<ArrayBufferLike>;
  secret: Secret | PrivateKey;
  options?: SignOptions;
}

export interface IverifyTokenPayload {
  token: string;
  secret: Secret | PublicKey;
  options?:VerifyOptions;
}

export type IverifyTokenResponse = string | JwtPayload | Jwt;

export interface IDecodeTokenPayload {
  token: string;
  tokenType: tokenTypeEnum;
}

export interface IGetTokenSecret {
  role: string;
  tokenType: tokenTypeEnum;
}

export interface ISignaturs {
  access_token_secrt: string | undefined;
  refresh_token_secrt: string | undefined;
  access_token_secrt_expires_in: string | undefined;
  refresh_token_secrt_expires_in: string | undefined;
}

export interface ITokenPayload extends JwtPayload {
  userId: Types.ObjectId ;
  email: string;
  role: roleEnum;
}



export interface RestPassord {
  email:string;
  resetToken:string;
  newPassword:string;
  confirmPassword:string;
} 

export interface IFollow {
  follower: Types.ObjectId;
  following: Types.ObjectId;
  status: followStatus;
}

export interface IMessageNotifation {
  token: string;
  data: {
    body: string;
    title: string;
    notificationId: string;
    targetId: string;
    type: string;
  };
}






export interface IPost {
  content: string | undefined;
  images: {
    url: string;
    key: string;
  }[] ;
  userId: Types.ObjectId;
  tags: Types.ObjectId[];
  hiddenBy: Types.ObjectId[];
  visibility: "public" | "private";
  createdAt?: Date;
  updatedAt?: Date;
}


export interface IComment {
  content: string;
  image:
    | {
        url: string;
        key: string;
      }
    | undefined;
  userId: Types.ObjectId;
  postId: Types.ObjectId;
  parentId?: Types.ObjectId | null;
}


export enum notificationTypeEnum {
  COMMENT = "comment",
  REPLY = "reply",
}

export interface INotification {
  _id?: Types.ObjectId;
  recipient_id: Types.ObjectId;
  sender_id: Types.ObjectId;
  type: notificationTypeEnum;
  target_id: Types.ObjectId;
  is_seen: boolean;
  created_at: Date;
}

export { roleEnum };
