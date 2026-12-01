import test from 'node:test';
import assert from 'node:assert/strict';
import { StudentModel } from '../../src/models/student.model.js';
import { TeacherModel } from '../../src/models/teacher.model.js';
import { FeeModel } from '../../src/models/fee.model.js';

test('Models are defined with required data access methods', () => {
  assert.equal(typeof StudentModel.findAll, 'function');
  assert.equal(typeof StudentModel.findById, 'function');
  assert.equal(typeof StudentModel.create, 'function');
  assert.equal(typeof StudentModel.update, 'function');
  assert.equal(typeof StudentModel.delete, 'function');

  assert.equal(typeof TeacherModel.findAll, 'function');
  assert.equal(typeof TeacherModel.findById, 'function');

  assert.equal(typeof FeeModel.getFeeStructure, 'function');
  assert.equal(typeof FeeModel.upsertStudentFee, 'function');
});

