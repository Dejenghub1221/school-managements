import { pool } from '../config/db.js';

export const UserModel = {
  async findByUsername(username) {
    const { rows } = await pool.query(
      'SELECT * FROM users WHERE LOWER(username) = LOWER($1)',
      [username]
    );
    return rows[0] || null;
  },

  async findById(id) {
    const { rows } = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
    return rows[0] || null;
  },

  async updatePassword(id, passwordHash) {
    const { rows } = await pool.query(
      `UPDATE users
       SET password_hash = $1, password_changed_at = NOW(), password_status = 'Active', updated_at = NOW()
       WHERE id = $2 RETURNING id, username, role, name, email`,
      [passwordHash, id]
    );
    return rows[0] || null;
  },

  async auditLog(actorUsername, actorRole, action, targetEntity, targetId, details = {}) {
    try {
      await pool.query(
        `INSERT INTO audit_log (actor_username, actor_role, action, target_entity, target_id, details)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [actorUsername || 'anonymous', actorRole || 'unknown', action, targetEntity, String(targetId || ''), JSON.stringify(details)]
      );
    } catch (err) {
      console.error('Audit log failed:', err.message);
    }
  }
};

export default UserModel;

