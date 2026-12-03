export const responseFormatter = (handler) => {
    return async (req, res, next) => {
        const { message = true, status = 200, data = undefined, extra = undefined } = await handler(req, res, next) || {};
        if (res.headersSent)
            return;
        return res.status(status).json({
            message, status, data, extra
        });
    };
};
