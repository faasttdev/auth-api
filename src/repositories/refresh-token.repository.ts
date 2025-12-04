import { db } from '../database/connection';
import { RefreshToken } from '../types';
import { generateUUID } from '../utils/uuid';

export class RefreshTokenRepository {
  async create(
    userId: string,
    tokenHash: string,
    expiresAt: Date
  ): Promise<RefreshToken> {
    const id = generateUUID();
    const now = new Date().toISOString();

    const stmt = db.prepare(`
      INSERT INTO refresh_tokens (id, user_id, refresh_token_hash, expires_at, created_at)
      VALUES (?, ?, ?, ?, ?)
    `);

    stmt.run(id, userId, tokenHash, expiresAt.toISOString(), now);

    return this.findById(id)!;
  }

  findById(id: string): RefreshToken | null {
    const stmt = db.prepare('SELECT * FROM refresh_tokens WHERE id = ?');
    return stmt.get(id) as RefreshToken | null;
  }

  findByUserId(userId: string): RefreshToken[] {
    const stmt = db.prepare('SELECT * FROM refresh_tokens WHERE user_id = ?');
    return stmt.all(userId) as RefreshToken[];
  }

  deleteByUserId(userId: string): boolean {
    const stmt = db.prepare('DELETE FROM refresh_tokens WHERE user_id = ?');
    const result = stmt.run(userId);
    return result.changes > 0;
  }

  deleteById(id: string): boolean {
    const stmt = db.prepare('DELETE FROM refresh_tokens WHERE id = ?');
    const result = stmt.run(id);
    return result.changes > 0;
  }

  deleteExpired(): number {
    const now = new Date().toISOString();
    const stmt = db.prepare('DELETE FROM refresh_tokens WHERE expires_at < ?');
    const result = stmt.run(now);
    return result.changes;
  }
}
