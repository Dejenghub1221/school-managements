import { pool } from '../config/db.js';

export const ExamModel = {
  async findAll() {
    const { rows } = await pool.query('SELECT * FROM exams ORDER BY date ASC');
    return rows;
  },

  async findById(id) {
    const { rows } = await pool.query('SELECT * FROM exams WHERE id = $1', [id]);
    return rows[0] || null;
  },

  async create(data) {
    const fields = Object.keys(data);
    const values = Object.values(data);
    const placeholders = fields.map((_, i) => `$${i + 1}`).join(', ');
    const query = `INSERT INTO exams (${fields.join(', ')}) VALUES (${placeholders}) RETURNING *`;
    const { rows } = await pool.query(query, values);
    return rows[0];
  },

  async update(id, data) {
    const fields = Object.keys(data).filter(k => k !== 'id');
    if (!fields.length) return this.findById(id);
    const setClause = fields.map((f, i) => `${f} = $${i + 1}`).join(', ');
    const values = [...fields.map(f => data[f]), id];
    const query = `UPDATE exams SET ${setClause} WHERE id = $${values.length} RETURNING *`;
    const { rows } = await pool.query(query, values);
    return rows[0];
  },

  async delete(id) {
    await pool.query('DELETE FROM exams WHERE id = $1', [id]);
    return true;
  }
};

export default ExamModel;

