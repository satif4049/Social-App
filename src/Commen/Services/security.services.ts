  import crypto from "node:crypto";
import envConfig from "../../Configs/env.config.js";

import bcrypt from "bcrypt";
const ENCRYPTION_KEY = Buffer.from(envConfig.encryption.key, "hex");

const IV_LENGTH = envConfig.encryption.iV
  ? parseInt(envConfig.encryption.iV)
  : 16;

class SecurityServices {
  

 encryption(text: string): string {
  const iv = crypto.randomBytes(IV_LENGTH);

  const cipher = crypto.createCipheriv("aes-256-cbc", ENCRYPTION_KEY, iv);

  let encryptedText = cipher.update(text, "utf8", "hex");
  encryptedText += cipher.final("hex");

  return `${iv.toString("hex")}:${encryptedText}`;
}

 decryption(chipher: string): string {
  const [iv, textEncryption] = chipher.split(":");

  if (!iv || !textEncryption) {
    throw new Error("Invalid encrypted text");
  }

  const ivHex = Buffer.from(iv, "hex");

  const decipher = crypto.createDecipheriv(
    "aes-256-cbc",
    ENCRYPTION_KEY,
    ivHex,
  );

  let decryptedText = decipher.update(textEncryption, "hex", "utf8");
  decryptedText += decipher.final("utf8");

  return decryptedText;
}

 hash = (plaintext:string):Promise<string>=> {
    return bcrypt.hash(plaintext , 10)
}


compareTwoHashs = (hash:string,plaintext:string):Promise<boolean>=>{
    return bcrypt.compare(hash,plaintext)
}



}

export default new SecurityServices()
























