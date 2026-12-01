import { pool } from '../config/db.js';
import { StudentModel } from '../models/student.model.js';
import { PaymentService } from './payment.service.js';

export const StudentService = {
  async registerWithFee({ studentData, paymentData, user }) {
    const { name, class: cls, roll, gender, dob, phone, email, guardian, address } = studentData;

    if (!name || !name.trim()) throw new Error('Student name is required.');
    if (!cls || !cls.trim()) throw new Error('Class is required.');

    // 1. Prevent duplicate registrations: Check by name + class + (phone or guardian or roll)
    if (roll) {
      const existingRoll = await StudentModel.findByRoll(roll);
      if (existingRoll) {
        throw new Error(`A student with roll number "${roll}" already exists.`);
      }
    }

    const { rows: dupMatch } = await pool.query(
      `SELECT id, name, class FROM students
       WHERE LOWER(name) = LOWER($1) AND class = $2
         AND (phone = $3 OR LOWER(guardian) = LOWER($4))
       LIMIT 1`,
      [name.trim(), cls.trim(), phone || '', guardian || '']
    );

    if (dupMatch.length > 0) {
      throw new Error(`A student record matching "${name}" in class "${cls}" already exists (ID: ${dupMatch[0].id}). Duplicate prevented.`);
    }

    // Auto-generate student ID if not provided
    const studentId = studentData.id || `S${Math.floor(1000 + Math.random() * 9000)}`;

    // Create student with initial status Pending Payment
    const student = await StudentModel.create({
      id: studentId,
      name: name.trim(),
      class: cls.trim(),
      roll: roll || null,
      gender: gender || 'Female',
      dob: dob || null,
      phone: phone || null,
      email: email || null,
      guardian: guardian || null,
      address: address || null,
      status: 'Pending Payment'
    });

    // Process fee and payment logic
    const paymentResult = await PaymentService.processRegistrationPayment({
      studentId: student.id,
      classId: cls,
      discountAmount: paymentData.discountAmount || 0,
      discountType: paymentData.discountType || null,
      discountReason: paymentData.discountReason || null,
      paymentAmount: paymentData.paymentAmount || 0,
      paymentMethod: paymentData.paymentMethod || 'Cash',
      referenceCode: paymentData.referenceCode || null,
      receivedBy: paymentData.receivedBy || user?.name || user?.username || 'Registrar',
      notes: paymentData.notes || null
    });

    const updatedStudent = await StudentModel.findById(student.id);

    return {
      student: updatedStudent,
      paymentResult
    };
  }
};

export default StudentService;

