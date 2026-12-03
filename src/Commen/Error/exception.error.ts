
import HttpError from "./http.error.js";

export class BadRequestException extends HttpError {
  constructor(message: string = "badRequest", cause?: unknown) {
    super(message, 400, cause);
  }
}

export class NotFoundException extends HttpError {
  constructor(message: string = "NotFound", cause?: unknown) {
    super(message, 404, cause);
  }
}

export class UnAuthorizedException extends HttpError {
  constructor(message: string = "NotFound", cause?: unknown) {
    super(message, 401, cause);
  }
}

export class ForbiddenException extends HttpError {
  constructor(message: string = "NotFound", cause?: unknown) {
    super(message, 403, cause);
  }
}

export class ConfilectException extends HttpError {
  constructor(message: string = "NotFound", cause?: unknown) {
    super(message, 409, cause);
  }
}

export class TooManyRequestsException extends HttpError {
  constructor(message: string = "NotFound", cause?: unknown) {
    super(message, 429, cause);
  }
}