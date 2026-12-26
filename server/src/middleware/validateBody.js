import { HttpError } from "../errors/HttpError.js";

export function validateBody(allowedFields) {
  const allowed = new Set(allowedFields);

  return function bodyValidator(request, _response, next) {
    if (
      request.body === null ||
      typeof request.body !== "object" ||
      Array.isArray(request.body)
    ) {
      next(new HttpError(400, "Request body must be a JSON object.", {
        body: "A JSON object is required.",
      }));
      return;
    }

    const fields = Object.fromEntries(
      Object.keys(request.body)
        .filter((field) => !allowed.has(field))
        .map((field) => [field, "This field is not allowed."]),
    );

    if (Object.keys(fields).length > 0) {
      next(new HttpError(400, "Request contains unsupported fields.", fields));
      return;
    }

    next();
  };
}
