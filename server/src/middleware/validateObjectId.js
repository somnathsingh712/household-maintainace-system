import mongoose from "mongoose";
import { HttpError } from "../errors/HttpError.js";

export function validateObjectId(request, _response, next) {
  if (!mongoose.isObjectIdOrHexString(request.params.id)) {
    next(new HttpError(400, "Invalid task ID.", { id: "Must be a valid ID." }));
    return;
  }

  next();
}
