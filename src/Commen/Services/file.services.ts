import { S3Bucket } from "../Clints/s3.clint.js";
import { BadRequestException } from "../Error/exception.error.js";



 class FileService extends S3Bucket{

    async uploadFile(file:Express.Multer.File , key:string){
        if (!file || !key) 
            throw new BadRequestException("file or key missed")
        if (!file.mimetype || !file.path)
            throw new BadRequestException("mimTpe or path are missed")
        const fileKey = `${key}/${file.filename}`
      await this.putObjectClient(fileKey , file)
      return this.getSignedUrl(fileKey)
    }
    deleteFile(key:string){
        return this.deletObjectClient(key)
    }
 }


 export default FileService