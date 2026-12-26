export class HttpError extends Error {
  constructor(statusCode, message, fields = {}) {
    super(message);
    this.name = "HttpError";
    this.statusCode = statusCode;
    this.fields = fields;
  }
}
