import { validationResult, body } from 'express-validator';

export function validate(schemas) {
  return async (req, res, next) => {
    for (const schema of schemas) {
      await schema.run(req);
    }
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: 'Validation failed', details: errors.array() });
    }
    next();
  };
}

export const registerSchema = [
  body('email').isEmail(),
  body('password').isLength({ min: 8 }),
];

export const loginSchema = [
  body('email').notEmpty(),
  body('password').notEmpty(),
];

export const createConversationSchema = [
  body('title').optional().isString().trim().isLength({ max: 200 }),
];

export const renameConversationSchema = [
  body('title').notEmpty().isString().trim().isLength({ max: 200 }),
];

export const sendMessageSchema = [
  body('content').notEmpty().isString().trim(),
];
