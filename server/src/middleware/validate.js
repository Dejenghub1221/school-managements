export function validate(schema) {
  return (req, res, next) => {
    if (!schema) return next();
    if (typeof schema === 'function') {
      const error = schema(req.body);
      if (error) return res.status(400).json({ error });
      return next();
    }
    // If schema has validate method (like Joi/Zod)
    if (schema.safeParse) {
      const result = schema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ error: result.error.errors?.[0]?.message || 'Validation failed' });
      }
      req.validatedBody = result.data;
    }
    next();
  };
}

export default validate;

