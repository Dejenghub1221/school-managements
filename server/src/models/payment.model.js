import { pool } from '../config/db.js';

export const PaymentModel = {
  async findAll({ limit = 500 } = {}) {
    const { rows } = await pool.query(
      `SELECT p.*, s.name as student_name, s.class as student_class
       FROM payments p
       LEFT JOIN students s ON s.id = p.student_id
       ORDER BY p.date DESC, p.created_at DESC
       LIMIT $1`,
      [limit]
    );
    return rows;
  },

  async findById(id) {
    const { rows } = await pool.query('SELECT * FROM payments WHERE id = $1', [id]);
    return rows[0] || null;
  },

  async findByReceiptNumber(receiptNumber) {
    const { rows } = await pool.query('SELECT * FROM payments WHERE receipt_number = $1', [receiptNumber]);
    return rows[0] || null;
  },

  async create(data) {
    const fields = Object.keys(data);
    const values = Object.values(data);
    const placeholders = fields.map((_, i) => `$${i + 1}`).join(', ');
    const query = `INSERT INTO payments (${fields.join(', ')}) VALUES (${placeholders}) RETURNING *`;
    const { rows } = await pool.query(query, values);
    return rows[0];
  },

  async getReceiptDetails(paymentId) {
    const { rows } = await pool.query(
      `SELECT p.*, s.name as student_name, s.class as student_class, s.roll as student_roll,
              s.guardian as guardian_name, s.status as student_status,
              f.amount as total_fee, f.paid as total_paid, f.discount, f.discount_type
       FROM payments p
       LEFT JOIN students s ON s.id = p.student_id
       LEFT JOIN fees f ON f.student_id = p.student_id
       WHERE p.id = $1`,
      [paymentId]
    );
    return rows[0] || null;
  }
};

export default PaymentModel;

