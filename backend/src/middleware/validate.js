export const validate = (schema, source = 'body') => (req, res, next) => {
  const result = schema.safeParse(req[source]);
  if (!result.success) return res.status(400).json({ success: false, error: 'Validation failed', details: result.error.flatten().fieldErrors });
  if (source === 'body') req.body = result.data;
  else {
    for (const key of Object.keys(req[source])) delete req[source][key];
    Object.assign(req[source], result.data);
  }
  next();
};


