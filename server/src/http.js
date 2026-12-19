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
  // a UNIQUE rule in schema.sql caught a duplicate (two requests at once): a 400, not a crash
  if (error.code === '23505') return res.status(400).json({ message: 'This already exists' });
  console.error(error);
  res.status(500).json({ message: 'Server error' });
}

// checks data with a Zod schema from schemas.js: the clean values, or a 400 with one message per field
// ({ message: the first problem, errors: { email: 'Enter a valid email', ... } }), the shape the forms expect
export function validate(schema, data) {
  const result = schema.safeParse(data ?? {});
  if (result.success) return result.data;
  const errors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] ?? 'form';
    if (!errors[field]) errors[field] = issue.message;
  }
  throw new HttpError(400, Object.values(errors)[0], errors);
}
