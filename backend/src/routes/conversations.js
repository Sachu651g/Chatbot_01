import { Router } from 'express';
import { authMiddleware } from '../middleware/authMiddleware.js';
import * as chatService from '../services/chatService.js';
import { validate, renameConversationSchema, createConversationSchema } from '../middleware/validate.js';

const router = Router();

router.use(authMiddleware);

// GET / — list conversations
router.get('/', async (req, res, next) => {
  try {
    const data = await chatService.listConversations(req.user.sub, req.query.page);
    res.json(data);
  } catch (err) {
    next(err);
  }
});

// POST / — create conversation
router.post('/', validate(createConversationSchema), async (req, res, next) => {
  try {
    const conversation = await chatService.createConversation(req.user.sub, req.body.title);
    res.status(201).json(conversation);
  } catch (err) {
    next(err);
  }
});

// PATCH /:id — rename conversation
router.patch('/:id', validate(renameConversationSchema), async (req, res, next) => {
  try {
    const conversation = await chatService.renameConversation(req.params.id, req.user.sub, req.body.title);
    res.json(conversation);
  } catch (err) {
    next(err);
  }
});

// DELETE /:id — delete conversation
router.delete('/:id', async (req, res, next) => {
  try {
    await chatService.deleteConversation(req.params.id, req.user.sub);
    res.status(200).json({ message: 'Deleted' });
  } catch (err) {
    next(err);
  }
});

export default router;
