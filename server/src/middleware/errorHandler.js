import mongoose from "mongoose";
import { HttpError } from "../errors/HttpError.js";

function getValidationFields(error) {
  return Object.fromEntries(
    Object.entries(error.errors).map(([path, fieldError]) => [
      path,
      fieldError instanceof mongoose.Error.CastError
        ? "Invalid value."
        : fieldError.message,
    ]),
  );
}

function getDuplicateFields(error) {
  return Object.fromEntries(
    Object.keys(error.keyValue ?? {}).map((field) => [
      field,
      "A record with this value already exists.",
    ]),
  );
}

export function errorHandler(error, _request, response, next) {
  if (response.headersSent) {
    next(error);
    return;
  }

  if (error instanceof mongoose.Error.ValidationError) {
    response.status(400).json({
      error: {
        message: "Validation failed.",
        fields: getValidationFields(error),
      },
    });
    return;
  }

  if (error instanceof mongoose.Error.CastError) {
    response.status(400).json({
      error: {
        message: "Invalid value.",
        fields: { [error.path]: "Invalid value." },
      },
    });
    return;
  }

  if (error instanceof mongoose.Error.StrictModeError) {
    response.status(400).json({
      error: {
        message: "Validation failed.",
        fields: { [error.path]: "Unknown field." },
      },
    });
    return;
  }

  if (error?.code === 11000) {
    response.status(409).json({
      error: {
        message: "A record with this value already exists.",
        fields: getDuplicateFields(error),
      },
    });
    return;
  }

  if (error?.type === "entity.parse.failed") {
    response.status(400).json({
      error: {
        message: "Request body contains invalid JSON.",
        fields: {},
      },
    });
    return;
  }

  if (error?.type === "entity.too.large") {
    response.status(413).json({
      error: {
        message: "Request body is too large.",
        fields: {},
      },
    });
    return;
  }

  if (error instanceof HttpError) {
    response.status(error.statusCode).json({
      error: {
        message: error.message,
        fields: error.fields,
      },
    });
    return;
  }

  console.error("Unhandled request error:", error);
  response.status(500).json({
    error: {
      message: "An unexpected error occurred.",
      fields: {},
    },
  });
}
