import { pool } from '../config/db.js';

export const AttendanceModel = {
  async find({ cls, date } = {}) {
    let query = 'SELECT * FROM attendance WHERE 1=1';
    const params = [];
    if (cls) {
      params.push(cls);
      query += ` AND class = $${params.length}`;
    }
    if (date) {
      params.push(date);
      query += ` AND date = $${params.length}`;
    }
    query += ' ORDER BY date DESC';
    const { rows } = await pool.query(query, params);
    return rows;
  },

  async mark({ student_id, class: cls, date, status, notes }) {
    const { rows } = await pool.query(
      `INSERT INTO attendance (student_id, class, date, status, notes)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (student_id, date)
       DO UPDATE SET status = EXCLUDED.status, notes = EXCLUDED.notes
       RETURNING *`,
      [student_id, cls, date, status, notes || '']
    );
    return rows[0];
  },

  async getByStudent(studentId) {
    const { rows } = await pool.query(
      'SELECT * FROM attendance WHERE student_id = $1 ORDER BY date DESC',
      [studentId]
    );
    return rows;
  }
};

export default AttendanceModel;

