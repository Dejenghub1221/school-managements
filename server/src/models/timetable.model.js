import { pool } from '../config/db.js';

export const TimetableModel = {
  async findByClass(cls) {
    const { rows } = await pool.query(
      `SELECT t.*, tc.name as teacher_name
       FROM timetable t
       LEFT JOIN teachers tc ON tc.id = t.teacher_id
       WHERE t.class = $1
       ORDER BY t.day_of_week ASC, t.start_time ASC`,
      [cls]
    );
    return rows;
  },

  async findByTeacher(teacherId) {
    const { rows } = await pool.query(
      `SELECT * FROM timetable
       WHERE teacher_id = $1
       ORDER BY day_of_week ASC, start_time ASC`,
      [teacherId]
    );
    return rows;
  },

  async create(data) {
    const fields = Object.keys(data);
    const values = Object.values(data);
    const placeholders = fields.map((_, i) => `$${i + 1}`).join(', ');
    const query = `INSERT INTO timetable (${fields.join(', ')}) VALUES (${placeholders}) RETURNING *`;
    const { rows } = await pool.query(query, values);
    return rows[0];
  },

  async delete(id) {
    await pool.query('DELETE FROM timetable WHERE id = $1', [id]);
    return true;
  }
};

export default TimetableModel;

