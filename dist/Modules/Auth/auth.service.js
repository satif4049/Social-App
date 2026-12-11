import { BadRequestException, ConfilectException, UnAuthorizedException } from "../../Commen/Error/exception.error.js";
import UserRepository from "../../DB/Repositories/user.repository.js";
import securityServices from "../../Commen/Services/security.services.js";
import crypto from "crypto";
import { v4 as uuidv4 } from "uuid";
import { eventEmitter } from "../../Commen/Services/email.services.js";
import RedisServices from "../../Commen/Services/redis.services.js";
import { emailOtpEXpiration, providersEnum, roleEnum, tokenTypeEnum } from "../../Commen/Types/Enum/all.enums.js";
import tokenServices from "../../Commen/Services/token.services.js";
import envConfig from "../../Configs/env.config.js";
import { OAuth2Client } from "google-auth-library";
const { user: userConfig, admin: adminConfig } = envConfig.jwt;
class AuthenticationService {
    userRepo = new UserRepository();
    redisService = new RedisServices();
    validateExpiresIn(value) {
        if (!/^\d+\s*(ms|milliseconds?|s|seconds?|m|minutes?|h|hours?|d|days?|w|weeks?|y|years?)$/i.test(value)) {
            throw new Error("Invalid token expiration format");
        }
        return value;
    }
    handleSendingVerficationOtp = async (email) => {
        const otp = crypto.randomInt(100000, 1000000).toString();
        const hashedOtp = await securityServices.hash(otp);
        eventEmitter.emit("sendEmail", {
            to: email,
            subject: "Email Vervication",
            html: `<h1> this is your verivication OTP</h1>
      <h2>${otp}</h2>
      <h3>this otp valid for 5 min</h3>
    `,
        });
        this.redisService.set({
            key: `email_vervication:${email}`,
            value: hashedOtp,
            options: { EX: emailOtpEXpiration },
        });
    };
    async signUp(bodyInfo) {
        const { firstName, lastName, email, password, gender, age, phone, role } = bodyInfo;
        const isEmailExist = await this.userRepo.findOneDocument({ email });
        if (isEmailExist)
            throw new ConfilectException("Email Already Exist");
        // Encryption
        // let encryptedNumber;
        // if (phone) encryptedNumber = securityServices.encryption(phone);
        // console.log(phone);
        // //  hashing
        // const passwordHashing = await securityServices.hash(password);
        // console.log("BEFORE CREATE:", passwordHashing);
        this.handleSendingVerficationOtp(email);
        return await this.userRepo.creatDocument({
            firstName,
            lastName,
            email,
            password: password,
            gender,
            age,
            phone: phone ?? "",
            role,
        });
    }
    bulitSecrtKey = (user) => {
        console.log({ user });
        let secretKey;
        console.log(user.role);
        switch (user.role) {
            case roleEnum.user:
                secretKey = userConfig;
                break;
            case roleEnum.admin:
                secretKey = adminConfig;
                break;
            default:
                throw new BadRequestException("role not found");
        }
        return secretKey;
    };
    bulitTokens = (user) => {
        console.log("ROLE INSIDE TOKENS:", user.role);
        let payload = {
            userId: user._id,
            email: user.email,
            role: user.role,
            jwtid: uuidv4(),
        };
        let secretKey = this.bulitSecrtKey(user);
        console.log({ secretKey });
        const accessToken = tokenServices.generateToken({
            payload,
            secret: secretKey?.access_token_secrt,
            options: {
                expiresIn: this.validateExpiresIn(secretKey.access_token_secrt_expires_in),
            },
        });
        const refreshToken = tokenServices.generateToken({
            payload,
            secret: secretKey.refresh_token_secrt,
            options: {
                expiresIn: this.validateExpiresIn(secretKey.refresh_token_secrt_expires_in),
            },
        });
        console.log({ accessToken, refreshToken });
        return { message: " generate Tokens", accessToken, refreshToken };
    };
    signIn = async (body) => {
        const { email, password } = body;
        const user = await this.userRepo.findOneDocument({ email });
        if (!user)
            throw new UnAuthorizedException(" Inavlid Email Or Password");
        console.log("ROLE FROM DATABASE:", user.role);
        console.log("FULL USER:", user.toObject());
        console.log({ user });
        console.log(password, user.password);
        const isPasswordMatched = await securityServices.compareTwoHashs(password, user.password);
        console.log({ isPasswordMatched });
        if (!isPasswordMatched)
            throw new UnAuthorizedException(" Inavlid Email Or Password");
        // if (!user.isEmailVerivcation)
        //   throw new UnAuthorizedException(" please confirm your email");
        return this.bulitTokens(user);
    };
    refreshToken = async (userRefreshToken) => {
        console.log({ userRefreshToken });
        const { user } = await tokenServices.decodeToken({
            token: userRefreshToken,
            tokenType: tokenTypeEnum.Refresh_Token,
        });
        console.log({ userinREfersh: user });
        let secretKey = this.bulitSecrtKey(user);
        let payload = {
            userId: user._id,
            email: user.email,
            role: user.role,
            jwtid: uuidv4(),
        };
        const accessToken = tokenServices.generateToken({
            payload,
            secret: secretKey.access_token_secrt,
            options: {
                expiresIn: this.validateExpiresIn(secretKey.access_token_secrt_expires_in),
            },
        });
        return { message: " generate Tokens successfuly", accessToken };
    };
    createPasswordResetToken = async (email) => {
        const resetToken = crypto.randomBytes(32).toString("hex");
        const hashedResetToken = await securityServices.hash(resetToken);
        await this.redisService.set({
            key: `reset_password:${email}`,
            value: hashedResetToken,
            options: { EX: 600 },
        });
        // 4. Return the original token to the frontend
        return {
            message: "OTP verified successfully",
            resetToken,
        };
    };
    confirmeEmail = async (body) => {
        const { email, otp } = body;
        const hashedOtp = await this.redisService.get(`email_vervication:${email}`);
        if (!hashedOtp) {
            throw new BadRequestException("invalid email or your otp is expirein");
        }
        const isValidHashed = await securityServices.compareTwoHashs(otp.toString(), hashedOtp);
        console.log({ isValidHashed });
        if (!isValidHashed) {
            throw new BadRequestException("invalid your otp ");
        }
        console.log({ isValidHashed });
        //  if valid ==> update db and delete key of otp to become valid only one use
        await this.userRepo.findOneAndUpdate({
            filter: { email },
            data: { isEmailVerivcation: true },
        });
        this.redisService.del(`email_vervication:${email}`);
        return true;
    };
    reSendOtp = async (email) => {
        const user = await this.userRepo.findOneDocument({ email });
        console.log({ user });
        if (!user)
            throw new BadRequestException("Email Not Found");
        if (user.isEmailVerivcation)
            throw new BadRequestException("Email Already Verified");
        await this.handleSendingVerficationOtp(user.email);
        return true;
    };
    forgetPassword = async (email) => {
        const user = await this.userRepo.findOneDocument({ email });
        console.log({ user });
        if (!user)
            throw new BadRequestException("There are no accounts in this email , Please go to register Page");
        await this.handleSendingVerficationOtp(user.email);
        return this.createPasswordResetToken(email);
    };
    resetPassword = async ({ email, resetToken, newPassword, confirmPassword, }) => {
        const hashedResetToken = await this.redisService.get(`reset_password:${email}`);
        if (!hashedResetToken) {
            throw new BadRequestException("Reset token expired or invalid");
        }
        const isValidToken = await securityServices.compareTwoHashs(resetToken, hashedResetToken);
        console.log({ isValidToken });
        if (!isValidToken) {
            throw new BadRequestException("Reset token expired or invalid");
        }
        const hashedPassword = await securityServices.hash(newPassword);
        const updatedUser = await this.userRepo.findOneAndUpdate({
            filter: { email },
            data: { hashedPassword, confirmPassword },
        });
        if (!updatedUser) {
            throw new BadRequestException("User not found");
        }
        await this.redisService.del(`reset_password:${email}`);
        return {
            message: "Password reset successfully",
        };
    };
    verifyIdToken = async (token) => {
        const client = new OAuth2Client();
        const ticket = await client.verifyIdToken({
            idToken: token,
            audience: envConfig.gcp.gcp_clint_id,
        });
        const payload = ticket.getPayload();
        return payload;
    };
    updateOrCreat = async (user, googleIdTokenPayload) => {
        const { sub, email, given_name, family_name } = googleIdTokenPayload;
        if (!sub || !email || !given_name) {
            throw new BadRequestException("Invalid Google User Data");
        }
        if (user) {
            return this.userRepo.updateDocumentById(user._id, { email, firstName: given_name, lastName: family_name }, { new: true });
        }
        else {
            const passwordHashing = await securityServices.hash(crypto.randomBytes(12).toString("hex"));
            return this.userRepo.creatDocument({
                googleSub: sub,
                providers: providersEnum.google,
                email,
                password: passwordHashing,
                firstName: given_name,
                lastName: family_name || " ",
            });
        }
    };
    googleSignup = async (idToken) => {
        const googleIdTokenPayload = await this.verifyIdToken(idToken);
        if (!googleIdTokenPayload || !googleIdTokenPayload.email_verified)
            throw new BadRequestException("Email not verified");
        const user = await this.userRepo.findOneDocument({
            googleSub: googleIdTokenPayload.sub,
            providers: providersEnum.google,
        });
        const handleUser = await this.updateOrCreat(user, googleIdTokenPayload);
        if (!handleUser) {
            throw new BadRequestException("Failed to create or update user");
        }
        return this.bulitTokens(handleUser);
    };
    googleSignin = async (idToken) => {
        const googleIdTokenPayload = await this.verifyIdToken(idToken);
        if (!googleIdTokenPayload || !googleIdTokenPayload.email_verified)
            throw new BadRequestException("Email not verified");
        const user = await this.userRepo.findOneDocument({
            googleSub: googleIdTokenPayload.sub,
            providers: providersEnum.google,
        });
        if (!user)
            throw new BadRequestException("user not found");
    };
}
export default new AuthenticationService();
