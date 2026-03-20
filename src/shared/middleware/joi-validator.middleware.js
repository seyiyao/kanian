// 📁 tenant/middleware/joi-validator.middleware.js

exports.validateBody = (schema) => {
  return async (req, res, next) => {
    console.debug('🔍 [Joi] Body eingehend:', req.body);

    try {
      const value = await schema.validateAsync(req.body, { abortEarly: false, stripUnknown: true });
      req.body = value;
      console.debug('✅ [Joi] Body validiert:', value);
      next();
    } catch (error) {
      console.warn('❌ [Joi] Body-Validierung fehlgeschlagen:', error.details);
      return res.status(400).json({
        success: false,
        errors: error.details.map((err) => ({
          type: 'validation',
          field: err.path.join('.'),
          message: err.message,
        })),
      });
    }
  };
};


exports.validateParams = (schema) => {
  return (req, res, next) => {
    console.debug('🔍 [Joi] Params eingehend:', req.params);

    const { error, value } = schema.validate(req.params, { abortEarly: false });

    if (error) {
      console.warn('❌ [Joi] Params-Validierung fehlgeschlagen:', error.details);
      return res.status(400).json({
        success: false,
        errors: error.details.map((err) => ({
          type: 'validation',
          field: err.path.join('.'),
          message: err.message
        }))
      });
    }

    req.params = value;
    console.debug('✅ [Joi] Params validiert:', value);
    next();
  };
};

exports.validateQuery = (schema) => {
  return (req, res, next) => {
    console.debug('🔍 [Joi] Query eingehend:', req.query);

    const { error, value } = schema.validate(req.query, { abortEarly: false });

    if (error) {
      console.warn('❌ [Joi] Query-Validierung fehlgeschlagen:', error.details);
      return res.status(400).json({
        success: false,
        errors: error.details.map((err) => ({
          type: 'validation',
          field: err.path.join('.'),
          message: err.message
        }))
      });
    }

    req.query = value;
    console.debug('✅ [Joi] Query validiert:', value);
    next();
  };
};
