import nodemailer from "nodemailer";
import { emailConfig } from "../../Configs/email.config.js";
export const emailTransporter = nodemailer.createTransport(emailConfig);
emailTransporter.verify((error, success) => {
    if (error) {
        console.log("SMTP Connection Error:", error);
    }
    else {
        console.log("SMTP Server is ready:", success);
    }
});
