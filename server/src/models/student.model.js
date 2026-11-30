import { pool } from '../config/db.js';

export const StudentModel = {
  async findAll({ cls, search, limit = 500, offset = 0 } = {}) {
    let query = 'SELECT * FROM students WHERE 1=1';
    const params = [];
    if (cls) {
      params.push(cls);
      query += ` AND class = $${params.length}`;
    }
    if (search) {
      params.push(`%${search.toLowerCase()}%`);
      query += ` AND (LOWER(name) LIKE $${params.length} OR LOWER(id) LIKE $${params.length})`;
    }
    query += ` ORDER BY name ASC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(limit, offset);
    const { rows } = await pool.query(query, params);
    return rows;
  },

  async findById(id) {
    const { rows } = await pool.query('SELECT * FROM students WHERE id = $1', [id]);
    return rows[0] || null;
  },

  async findByRoll(roll) {
    const { rows } = await pool.query('SELECT * FROM students WHERE roll = $1', [roll]);
    return rows[0] || null;
  },

  async create(data) {
    const fields = Object.keys(data);
    const values = Object.values(data);
    const placeholders = fields.map((_, i) => `$${i + 1}`).join(', ');
    const query = `INSERT INTO students (${fields.join(', ')}) VALUES (${placeholders}) RETURNING *`;
    const { rows } = await pool.query(query, values);
    return rows[0];
  },

  async update(id, data) {
    const fields = Object.keys(data).filter(k => k !== 'id');
    if (!fields.length) return this.findById(id);
    const setClause = fields.map((f, i) => `${f} = $${i + 1}`).join(', ');
    const values = [...fields.map(f => data[f]), id];
    const query = `UPDATE students SET ${setClause} WHERE id = $${values.length} RETURNING *`;
    const { rows } = await pool.query(query, values);
    return rows[0];
  },

  async delete(id) {
    await pool.query('DELETE FROM students WHERE id = $1', [id]);
    return true;
  },

  async getPayments(studentId) {
    const { rows } = await pool.query(
      `SELECT * FROM payments WHERE student_id = $1 ORDER BY date DESC, created_at DESC`,
      [studentId]
    );
    return rows;
  },

  async getFees(studentId) {
    const { rows } = await pool.query(
      `SELECT * FROM fees WHERE student_id = $1`,
      [studentId]
    );
    return rows;
  }
};

export default StudentModel;

