import { HttpError } from "../errors/HttpError.js";

export function notFoundHandler(request, _response, next) {
  next(new HttpError(404, `Route not found: ${request.method} ${request.path}`));
}
