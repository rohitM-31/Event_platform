/**
 * An error with an HTTP status code. Throw it from any controller;
 * the error handler middleware turns it into a JSON response.
 * `errors` is an optional { fieldName: message } object for form validation.
 */
export class HttpError extends Error {
  constructor(status, message, errors) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}
