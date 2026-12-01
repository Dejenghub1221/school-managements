import { pool } from '../config/db.js';
import { PaymentModel } from '../models/payment.model.js';
import { FeeModel } from '../models/fee.model.js';
import { StudentModel } from '../models/student.model.js';

export const PaymentService = {
  generateReceiptNumber() {
    const d = new Date();
    const ymd = d.toISOString().slice(0, 10).replace(/-/g, '');
    const rand = Math.floor(1000 + Math.random() * 9000);
    return `REC-${ymd}-${rand}`;
  },

  async calculateRequiredFee(classId) {
    try {
      const structure = await FeeModel.getFeeStructure(classId);
      const baseFee = structure ? Number(structure.amount) : 500;
      const minInitial = structure ? Number(structure.min_initial_payment || baseFee) : 250;
      const term = structure?.term || 'Term 1';

      return {
        baseFee,
        minInitial,
        term,
        structureId: structure?.id || null
      };
    } catch {
      return {
        baseFee: 500,
        minInitial: 250,
        term: 'Term 1',
        structureId: null
      };
    }
  },

  async processRegistrationPayment({
    studentId,
    classId,
    discountAmount = 0,
    discountType = null,
    discountReason = null,
    paymentAmount = 0,
    paymentMethod = 'Cash',
    referenceCode = null,
    receivedBy = 'Registrar',
    notes = null
  }) {
    const { baseFee, minInitial, term } = await this.calculateRequiredFee(classId);

    const discount = Math.max(0, Number(discountAmount) || 0);
    const netDue = Math.max(0, baseFee - discount);
    const paidSoFar = Math.max(0, Number(paymentAmount) || 0);
    const balance = Math.max(0, netDue - paidSoFar);

    const isExempt = discount >= baseFee;
    const meetsThreshold = isExempt || paidSoFar >= minInitial;
    const enrollmentStatus = meetsThreshold ? 'Active' : 'Pending Payment';

    // 1. Upsert Fee Record
    const feeRecord = await FeeModel.upsertStudentFee({
      student_id: studentId,
      amount: netDue,
      paid: paidSoFar,
      discount,
      discount_type: discountType,
      discount_reason: discountReason,
      status: balance === 0 ? 'Paid' : (paidSoFar > 0 ? 'Partial' : 'Unpaid'),
      term
    });

    let paymentRecord = null;
    let receiptNumber = null;

    // 2. Record Payment if amount > 0 or if full exemption
    if (paidSoFar > 0 || isExempt) {
      receiptNumber = this.generateReceiptNumber();
      paymentRecord = await PaymentModel.create({
        student_id: studentId,
        amount: paidSoFar,
        method: isExempt ? 'Exemption / Scholarship' : (paymentMethod || 'Cash'),
        date: new Date().toISOString().slice(0, 10),
        transaction_ref: referenceCode || null,
        received_by: receivedBy || 'Registrar',
        notes: notes || (isExempt ? `Full exemption granted: ${discountReason || 'Approved'}` : 'Student registration payment'),
        status: 'Completed',
        receipt_number: receiptNumber
      });
    }

    // 3. Update Student Enrollment Status
    await StudentModel.update(studentId, { status: enrollmentStatus });

    return {
      studentId,
      enrollmentStatus,
      baseFee,
      discount,
      netDue,
      paidAmount: paidSoFar,
      balance,
      isExempt,
      receiptNumber,
      paymentId: paymentRecord?.id || null,
      feeId: feeRecord?.id || null
    };
  },

  async recordSubsequentPayment({
    studentId,
    amount,
    paymentMethod = 'Cash',
    referenceCode = null,
    receivedBy = 'Cashier',
    notes = null
  }) {
    const numAmt = Number(amount);
    if (!numAmt || numAmt <= 0) {
      throw new Error('Payment amount must be greater than 0.');
    }

    const { rows: fees } = await pool.query('SELECT * FROM fees WHERE student_id = $1 LIMIT 1', [studentId]);
    const fee = fees[0];
    if (!fee) {
      throw new Error('No fee record found for this student.');
    }

    const receiptNumber = this.generateReceiptNumber();
    const payment = await PaymentModel.create({
      student_id: studentId,
      amount: numAmt,
      method: paymentMethod,
      date: new Date().toISOString().slice(0, 10),
      transaction_ref: referenceCode || null,
      received_by: receivedBy,
      notes: notes || 'Student fee payment',
      status: 'Completed',
      receipt_number: receiptNumber
    });

    const newPaid = Number(fee.paid || 0) + numAmt;
    const newBalance = Math.max(0, Number(fee.amount) - newPaid);
    const newStatus = newBalance <= 0 ? 'Paid' : 'Partial';

    await pool.query(
      `UPDATE fees SET paid = $1, status = $2, updated_at = NOW() WHERE id = $3`,
      [newPaid, newStatus, fee.id]
    );

    // If student was Pending Payment, activate enrollment
    await pool.query(
      `UPDATE students SET status = 'Active' WHERE id = $1 AND status = 'Pending Payment'`,
      [studentId]
    );

    return {
      payment,
      receiptNumber,
      newPaid,
      newBalance,
      feeStatus: newStatus
    };
  }
};

export default PaymentService;
