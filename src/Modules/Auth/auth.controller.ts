import { Router  ,type Request , type Response } from "express";
import authServices from "./auth.service.js"
import { validationMiddleWare } from "../../Middlewares/zod-validation.middleware.js";
import { forgetPassword, login, signup } from "./auth.validation.js";
import { BadRequestException } from "../../Commen/Error/exception.error.js";
import { responseFormatter } from "../../Middlewares/response-handler-middleware.js";

const authController = Router()

authController.post(
  "/signup",
  validationMiddleWare(signup),
  responseFormatter(async (req: Request, res: Response) => {
    const data = await authServices.signUp(req.validateData.body);
      return { message: "User SignUn Successfuly ", data:data, status: 201 };
  }),
);


authController.post(
  "/signIn",
  validationMiddleWare(login),
  responseFormatter(async (req:Request, res:Response) => {
    const { email, password } = req.validateData.body;
    const token = await authServices.signIn({ email, password });

   return { message: "User SignIn Successfuly ", data:token, status:201 };
  }),
);
authController.post(
  "/refresh-Token",
  responseFormatter(async (req:Request, res:Response) => {
    const { refreshsignintoken } = req.headers;
    if (!refreshsignintoken || typeof refreshsignintoken !== "string")
      throw new BadRequestException("refersh token is required");
    const token = await authServices.refreshToken(refreshsignintoken);

   return({ Message: "User SignIn Successfuly ", data:token , status:201});
  }),
);

authController.patch(
  "/confirm-email",
  responseFormatter(async (req:Request, res:Response) => {
    const resulte = await authServices.confirmeEmail(req.body);
    return({ message: "confirm email done", resulte  , status:201});
  }),
);


authController.post(
  "/resend-otp",
  responseFormatter(async (req:Request, res:Response) => {
    const { email } = req.body;
    const resulte = await authServices.reSendOtp(email);
    return({ message: "OTP Resend Successfully", resulte, status: 201 });
  }
),
);
authController.post(
  "/forget-password",
  responseFormatter(async (req: Request, res: Response) => {
    const { email } = req.body;
    const result = await authServices.forgetPassword(email);
    return({ message: "OTP send Successfully", data:result, status: 201 });
  }),
);
authController.post(
  "/reset-password",
  validationMiddleWare(forgetPassword),
  responseFormatter(async (req: Request, res: Response) => {
    const { email, resetToken, newPassword, confirmPassword } = req.body;
    const result = await authServices.resetPassword({
      email,
      resetToken,
      newPassword,
      confirmPassword,
    });
    return {
      message: "Password Changing Successfuly",
      status: 201,
      data: result,
    };
  }),
);


authController.post(
  "/signup-google",
  responseFormatter(async (req:Request, res:Response) => {
    const { idToken } = req.body;
    if (!idToken) throw new BadRequestException("Google Id Tpken Is Required");
    const resulte = await authServices.googleSignup(idToken);
    return { message: "sign up successfuly", data: resulte, status: 201 };
  }),
);
authController.post("/signin-google", async (req, res) => {
  const { idToken } = req.body;
  if (!idToken)
    throw new BadRequestException("Google Id Tpken Is Required")
  const resulte = await authServices.googleSignin(idToken);
   return { message: "sign in successfuly", data: resulte, status: 201 };
});





export default authController