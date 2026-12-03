import jwt from "jsonwebtoken";
import { BadRequestException, UnAuthorizedException, NotFoundException, } from "../Error/exception.error.js";
import envConfig from "../../Configs/env.config.js";
import { roleEnum, tokenTypeEnum, } from "../Types/Enum/all.enums.js";
import UserRepository from "../../DB/Repositories/user.repository.js";
import RedisServices from "./redis.services.js";
const jwtConfig = envConfig.jwt;
class TokenService {
    userRepo = new UserRepository();
    redisService = new RedisServices();
    detectRoleSecret = (role) => {
        let signatur;
        if (role == roleEnum.user) {
            signatur = jwtConfig.user;
        }
        else if (role == roleEnum.admin) {
            signatur = jwtConfig.admin;
        }
        else {
            throw new BadRequestException("Inavlid Role");
        }
        return signatur;
    };
    generateToken = ({ payload, secret, options, }) => jwt.sign(payload, secret, options);
    verifyToken = ({ token, secret, }) => jwt.verify(token, secret);
    getTokenSecret = ({ role, tokenType }) => {
        const roleSignatur = this.detectRoleSecret(role);
        let signaturs;
        switch (tokenType) {
            case tokenTypeEnum.Access_Token:
                signaturs = roleSignatur.access_token_secrt;
                break;
            case tokenTypeEnum.Refresh_Token:
                signaturs = roleSignatur.refresh_token_secrt;
                break;
            default:
                throw new BadRequestException("Invalid Token Type");
        }
        if (typeof signaturs !== "string" || !signaturs) {
            throw new BadRequestException("Token Secret Not Found");
        }
        return signaturs;
    };
    decodeToken = async ({ token, tokenType }) => {
        const data = jwt.decode(token);
        const role = data?.role;
        if (!role)
            throw new BadRequestException("Role Not Found");
        const signatureVerifyToken = this.getTokenSecret({
            role,
            tokenType,
        });
        const decodeData = this.verifyToken({
            token,
            secret: signatureVerifyToken,
        });
        console.log({ decodeData });
        const userId = decodeData?.userId;
        console.log({ userId });
        const isTokenBlockList = await this.redisService.get(`bl_${tokenType}_${decodeData.jwtid}`);
        console.log({ isTokenBlockList });
        if (isTokenBlockList)
            throw new UnAuthorizedException("This Token is revoked try re-lohin");
        const user = await this.userRepo.findDocumentByID({
            id: userId,
            projection: { password: -1, role: -1, firstName: -1, lastName: -1 },
        });
        if (!user)
            throw new NotFoundException("User  Not Found");
        console.log({ userIndecode: user });
        return { user, tokenData: decodeData };
    };
}
export default new TokenService();
