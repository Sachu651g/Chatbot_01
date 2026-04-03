import pool from '../db/pool.js';

export async function createConversation(userId, title = 'New Conversation') {
  const result = await pool.query(
    'INSERT INTO conversations (user_id, title) VALUES ($1, $2) RETURNING *',
    [userId, title]
  );
  return result.rows[0];
}

export async function listConversations(userId, page = 1) {
  const offset = (page - 1) * 20;
  const result = await pool.query(
    'SELECT id, title, created_at, updated_at FROM conversations WHERE user_id=$1 ORDER BY updated_at DESC LIMIT 20 OFFSET $2',
    [userId, offset]
  );
  return { conversations: result.rows, page, hasMore: result.rows.length === 20 };
}

export async function getConversation(id, userId) {
  const result = await pool.query('SELECT * FROM conversations WHERE id=$1', [id]);
  if (result.rows.length === 0) {
    const err = new Error('Conversation not found');
    err.status = 404;
    throw err;
  }
  const conversation = result.rows[0];
  if (String(conversation.user_id) !== String(userId)) {
    const err = new Error('Forbidden');
    err.status = 403;
    throw err;
  }
  return conversation;
}

export async function renameConversation(id, userId, title) {
  await getConversation(id, userId);
  const result = await pool.query(
    'UPDATE conversations SET title=$1, updated_at=now() WHERE id=$2 RETURNING *',
    [title, id]
  );
  return result.rows[0];
}

export async function deleteConversation(id, userId) {
  await getConversation(id, userId);
  await pool.query('DELETE FROM conversations WHERE id=$1', [id]);
}

export async function getMessages(conversationId, userId, page = 1) {
  await getConversation(conversationId, userId);
  const offset = (page - 1) * 50;
  const result = await pool.query(
    'SELECT id, role, content, created_at FROM messages WHERE conversation_id=$1 ORDER BY created_at DESC LIMIT 50 OFFSET $2',
    [conversationId, offset]
  );
  return { messages: result.rows, page, hasMore: result.rows.length === 50 };
}

export async function saveMessage(conversationId, role, content) {
  const result = await pool.query(
    'INSERT INTO messages (conversation_id, role, content) VALUES ($1, $2, $3) RETURNING *',
    [conversationId, role, content]
  );
  await pool.query('UPDATE conversations SET updated_at=now() WHERE id=$1', [conversationId]);
  return result.rows[0];
}

export async function replaceLastAssistantMessage(conversationId, newContent) {
  const result = await pool.query(
    `UPDATE messages SET content=$1
     WHERE id = (
       SELECT id FROM messages
       WHERE conversation_id=$2 AND role='assistant'
       ORDER BY created_at DESC LIMIT 1
     )
     RETURNING *`,
    [newContent, conversationId]
  );
  return result.rows[0];
}

export async function autoTitle(conversationId, firstMessage) {
  const title = firstMessage.slice(0, 60);
  const result = await pool.query(
    'UPDATE conversations SET title=$1 WHERE id=$2 RETURNING *',
    [title, conversationId]
  );
  return result.rows[0];
}
