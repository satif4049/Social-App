import envConfig from "../../Configs/env.config.js";
import { BadRequestException } from "../Error/exception.error.js";
import { emailTransporter } from "../Clints/email.clint.js";
import { EventEmitter } from "node:events";
import { SendMailOptions } from "nodemailer";
const {email} = envConfig
export const sendEmail = async ({
  to,
  subject = "No Replay",
  html="",
  attachments = [],
}: SendMailOptions) => {
    if (!html && !attachments?.length) throw new BadRequestException("Message or Attachments are required");
        
    
  try {
    const info = await emailTransporter.sendMail({
      from: ` "Sarahah App"<${email.user}>`, // sender address
      to, // list of recipients
      subject, // subject line

      html: html, // HTML body
      attachments,
    });

    console.log("Message sent: %s", info.messageId);
    return true;
  } catch (err) {
    console.error("Error while sending mail:", err);
    throw new BadRequestException("Error while sending mail:" , err);
    
  }
};



export const eventEmitter = new EventEmitter()
eventEmitter.on("sendEmail",(  { to, subject = "No Replay", html, attachments=[] })=>{
    sendEmail({
      to,
      subject,
      html,
      attachments
    });

    console.log("data recived successfuly");
    
});