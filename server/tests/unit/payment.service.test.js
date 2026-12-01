import test from 'node:test';
import assert from 'node:assert/strict';
import { PaymentService } from '../../src/services/payment.service.js';

test('PaymentService generates properly formatted receipt numbers', () => {
  const receipt = PaymentService.generateReceiptNumber();
  assert.ok(receipt.startsWith('REC-'), 'Receipt number should start with REC-');
  assert.match(receipt, /^REC-\d{8}-\d{4}$/, 'Receipt should match pattern REC-YYYYMMDD-XXXX');
});

test('PaymentService calculates required fee and thresholds correctly', async () => {
  // calculateRequiredFee fallback behavior
  const feeInfo = await PaymentService.calculateRequiredFee('7A');
  assert.ok(feeInfo.baseFee > 0, 'Base fee should be positive');
  assert.ok(feeInfo.minInitial > 0, 'Minimum initial payment should be positive');
  assert.ok(feeInfo.minInitial <= feeInfo.baseFee, 'Minimum initial payment should not exceed base fee');
});

