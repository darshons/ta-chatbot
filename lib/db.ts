import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.join(process.cwd(), 'conversations.db');
const db = new Database(dbPath);

// Initialize database schema
db.exec(`
  CREATE TABLE IF NOT EXISTS conversations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    conversation_id TEXT NOT NULL,
    student_message TEXT NOT NULL,
    ai_response TEXT NOT NULL,
    timestamp INTEGER NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

export interface ConversationEntry {
  id?: number;
  conversation_id: string;
  student_message: string;
  ai_response: string;
  timestamp: number;
  created_at?: string;
}

export function saveConversation(entry: Omit<ConversationEntry, 'id' | 'created_at'>) {
  const stmt = db.prepare(`
    INSERT INTO conversations (conversation_id, student_message, ai_response, timestamp)
    VALUES (?, ?, ?, ?)
  `);

  return stmt.run(
    entry.conversation_id,
    entry.student_message,
    entry.ai_response,
    entry.timestamp
  );
}

export function getAllConversations(): ConversationEntry[] {
  const stmt = db.prepare('SELECT * FROM conversations ORDER BY created_at DESC');
  return stmt.all() as ConversationEntry[];
}

export function getConversationsByConversationId(conversationId: string): ConversationEntry[] {
  const stmt = db.prepare('SELECT * FROM conversations WHERE conversation_id = ? ORDER BY timestamp ASC');
  return stmt.all(conversationId) as ConversationEntry[];
}

export default db;
