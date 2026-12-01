import { pool } from '../config/db.js';

export const FeeModel = {
  async getFeeStructure(classId) {
    const { rows } = await pool.query(
      `SELECT * FROM fee_structures WHERE class_id = $1 OR class_id IS NULL ORDER BY class_id NULLS LAST LIMIT 1`,
      [classId || null]
    );
    return rows[0] || null;
  },

  async getAllStructures() {
    const { rows } = await pool.query('SELECT * FROM fee_structures ORDER BY class_id ASC');
    return rows;
  },

  async findByStudentId(studentId) {
    const { rows } = await pool.query('SELECT * FROM fees WHERE student_id = $1', [studentId]);
    return rows;
  },

  async upsertStudentFee(feeData) {
    const {
      student_id,
      amount,
      paid = 0,
      discount = 0,
      discount_type = null,
      discount_reason = null,
      status = 'Unpaid',
      term = 'Term 1'
    } = feeData;

    const { rows: existing } = await pool.query(
      'SELECT id, amount, paid FROM fees WHERE student_id = $1',
      [student_id]
    );

    if (existing.length) {
      const { rows } = await pool.query(
        `UPDATE fees
         SET amount = $1, paid = $2, discount = $3, discount_type = $4,
             discount_reason = $5, status = $6, term = $7, updated_at = NOW()
         WHERE student_id = $8 RETURNING *`,
        [amount, paid, discount, discount_type, discount_reason, status, term, student_id]
      );
      return rows[0];
    } else {
      const { rows } = await pool.query(
        `INSERT INTO fees (student_id, amount, paid, discount, discount_type, discount_reason, status, term)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
        [student_id, amount, paid, discount, discount_type, discount_reason, status, term]
      );
      return rows[0];
    }
  }
};

export default FeeModel;

