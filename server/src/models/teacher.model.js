import { pool } from '../config/db.js';

export const TeacherModel = {
  async findAll({ search } = {}) {
    let query = 'SELECT * FROM teachers';
    const params = [];
    if (search) {
      params.push(`%${search.toLowerCase()}%`);
      query += ` WHERE LOWER(name) LIKE $1 OR LOWER(subject) LIKE $1 OR LOWER(id) LIKE $1`;
    }
    query += ' ORDER BY name ASC';
    const { rows } = await pool.query(query, params);
    return rows;
  },

  async findById(id) {
    const { rows } = await pool.query('SELECT * FROM teachers WHERE id = $1', [id]);
    return rows[0] || null;
  },

  async findBySubject(subject) {
    const { rows } = await pool.query('SELECT * FROM teachers WHERE subject = $1 ORDER BY name ASC', [subject]);
    return rows;
  },

  async create(data) {
    const fields = Object.keys(data);
    const values = Object.values(data);
    const placeholders = fields.map((_, i) => `$${i + 1}`).join(', ');
    const query = `INSERT INTO teachers (${fields.join(', ')}) VALUES (${placeholders}) RETURNING *`;
    const { rows } = await pool.query(query, values);
    return rows[0];
  },

  async update(id, data) {
    const fields = Object.keys(data).filter(k => k !== 'id');
    if (!fields.length) return this.findById(id);
    const setClause = fields.map((f, i) => `${f} = $${i + 1}`).join(', ');
    const values = [...fields.map(f => data[f]), id];
    const query = `UPDATE teachers SET ${setClause} WHERE id = $${values.length} RETURNING *`;
    const { rows } = await pool.query(query, values);
    return rows[0];
  },

  async delete(id) {
    await pool.query('DELETE FROM teachers WHERE id = $1', [id]);
    return true;
  }
};

export default TeacherModel;

