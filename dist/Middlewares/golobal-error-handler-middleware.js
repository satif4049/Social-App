const globalErrorHandler = (err, req, res, next) => {
    const status = err.status || 500;
    console.error(err.stack);
    return res.status(status).json({
        err_Message: err.message || "Internal Server Error",
        stack: err.stack,
        cause: err.cause
    });
};
export default globalErrorHandler;
