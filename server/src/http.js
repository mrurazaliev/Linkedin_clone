// an error the user should see: status + short message (+ one message per form field)
export class HttpError extends Error {
  constructor(status, message, errors) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

// last middleware in index.js: every thrown error ends here and leaves as { message }
export function errorHandler(error, req, res, next) {
  if (error instanceof HttpError) {
    return res.status(error.status).json({ message: error.message, ...(error.errors ? { errors: error.errors } : {}) });
  }
  // broken JSON in the request body (express.json() throws it)
  if (error.type === 'entity.parse.failed') return res.status(400).json({ message: 'Invalid JSON' });
  console.error(error);
  res.status(500).json({ message: 'Server error' });
}
