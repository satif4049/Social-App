import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand, S3Client, } from "@aws-sdk/client-s3";
import envConfig from "../../Configs/env.config.js";
import fs from "node:fs";
export class S3Bucket {
    s3Client = new S3Client({
        credentials: {
            accessKeyId: envConfig.s3Bucket.access_key_id,
            secretAccessKey: envConfig.s3Bucket.access_secret_key,
        },
        region: envConfig.s3Bucket.bucketRegion,
    });
    bucketName = envConfig.s3Bucket.bucketName;
    //    upload - putObjectComment {key , bucketna,e ,body ,contentType}
    putObjectClient(key, file) {
        const comment = new PutObjectCommand({
            Key: key,
            Bucket: this.bucketName,
            Body: fs.createReadStream(file.path),
            ContentType: file.mimetype,
        });
        return this.s3Client.send(comment);
    }
    async getSignedUrl(key) {
        const comment = new GetObjectCommand({
            Key: key,
            Bucket: this.bucketName,
        });
        const url = await getSignedUrl(this.s3Client, comment, { expiresIn: 350 });
        return { url, key };
    }
    deletObjectClient(key) {
        const comment = new DeleteObjectCommand({
            Key: key,
            Bucket: this.bucketName,
        });
        return this.s3Client.send(comment);
    }
}
