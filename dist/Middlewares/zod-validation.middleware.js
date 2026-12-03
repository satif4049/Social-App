import { BadRequestException } from "../Commen/Error/exception.error.js";
export const validationMiddleWare = (schema) => {
    return (req, res, next) => {
        const validationResult = schema.safeParse({
            body: req.body,
            params: req.params,
            query: req.query,
            //  file:req.files ??[],
        });
        if (!validationResult.success) {
            throw new BadRequestException("Validation Error", validationResult.error.issues);
        }
        req.validateData = validationResult.data;
        next();
    };
};
