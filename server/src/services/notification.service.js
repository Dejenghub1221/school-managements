import { pool } from '../config/db.js';

export const NotificationService = {
  async getRecent({ limit = 10 } = {}) {
    try {
      const { rows: announcements } = await pool.query(
        'SELECT id, title, content, created_at FROM announcements ORDER BY created_at DESC LIMIT $1',
        [limit]
      );
      return announcements;
    } catch {
      return [];
    }
  }
};

export default NotificationService;

