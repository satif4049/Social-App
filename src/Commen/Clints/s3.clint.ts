import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import {
    DeleteObjectCommand,
  GetObjectCommand,
  PutObjectAclCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import envConfig from "../../Configs/env.config.js";
import Multer from "multer";
import fs from "node:fs";
export abstract class S3Bucket {
  private s3Client = new S3Client({
    credentials: {
      accessKeyId: envConfig.s3Bucket.access_key_id,
      secretAccessKey: envConfig.s3Bucket.access_secret_key,
    },
    region: envConfig.s3Bucket.bucketRegion,
  });
  private bucketName = envConfig.s3Bucket.bucketName;

  //    upload - putObjectComment {key , bucketna,e ,body ,contentType}
  putObjectClient(key: string, file: Express.Multer.File) {
    const comment = new PutObjectCommand({
      Key: key,
      Bucket: this.bucketName,
      Body: fs.createReadStream(file.path),
      ContentType: file.mimetype,
    });
    return this.s3Client.send(comment);
  }
   async  getSignedUrl(key: string) {
    const comment = new GetObjectCommand({
      Key: key,
      Bucket: this.bucketName,
    });
    const url = await getSignedUrl(this.s3Client, comment ,{expiresIn:350});
      
    return {url , key}
  }
  deletObjectClient(key:string){
    const comment = new DeleteObjectCommand({
      Key: key,
      Bucket: this.bucketName,
    });
    return this.s3Client.send(comment);
  }
}
