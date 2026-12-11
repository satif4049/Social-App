import { S3Bucket } from "../Clints/s3.clint.js";
import { BadRequestException } from "../Error/exception.error.js";



 class FileService extends S3Bucket {
   async uploadFile(file: Express.Multer.File, key: string) {
     if (!file || !key) throw new BadRequestException("file or key missed");
     if (!file.mimetype || !file.path)
       throw new BadRequestException("mimTpe or path are missed");
     const fileKey = `${key}/${file.filename}`;
     await this.putObjectClient(fileKey, file);
     return this.getSignedUrl(fileKey);
   }
   async uploadFiles(files: Express.Multer.File[], key: string) {
     if (!files || !files.length || !key)
       throw new BadRequestException("files or key missed");

     const uploadedFiles = await Promise.all(
       files.map(async (file) => {
         if (!file.mimetype || !file.path)
           throw new BadRequestException("mimetype or path are missed");

         const fileKey = `${key}/${file.filename}`;

         await this.putObjectClient(fileKey, file);

         return this.getSignedUrl(fileKey);
       }),
     );

     return uploadedFiles;
   }

   deleteFile(key: string) {
     return this.deletObjectClient(key);
   }
 }


 export default FileService