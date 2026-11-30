import { pool } from '../config/db.js';

export const FeeApprovalService = {
  async listRequests({ status } = {}) {
    let query = `
      SELECT r.*, s.name as student_name, s.class as student_class
      FROM fee_discount_requests r
      LEFT JOIN students s ON s.id = r.student_id
      WHERE 1=1
    `;
    const params = [];
    if (status) {
      params.push(status);
      query += ` AND r.status = $${params.length}`;
    }
    query += ' ORDER BY r.created_at DESC';
    const { rows } = await pool.query(query, params);
    return rows;
  },

  async approveOrReject({ requestId, status, reviewerUsername, notes }) {
    if (!['Approved', 'Rejected'].includes(status)) {
      throw new Error('Status must be Approved or Rejected');
    }

    const { rows: reqs } = await pool.query('SELECT * FROM fee_discount_requests WHERE id = $1', [requestId]);
    const req = reqs[0];
    if (!req) throw new Error('Fee discount request not found');

    await pool.query(
      `UPDATE fee_discount_requests
       SET status = $1, reviewed_by = $2, review_notes = $3, reviewed_at = NOW()
       WHERE id = $4`,
      [status, reviewerUsername, notes || '', requestId]
    );

    if (status === 'Approved') {
      await pool.query(
        `UPDATE fees
         SET discount = discount + $1, discount_type = $2, updated_at = NOW()
         WHERE student_id = $3`,
        [req.requested_discount, req.discount_type, req.student_id]
      );
    }

    return { requestId, status, success: true };
  }
};

export default FeeApprovalService;

