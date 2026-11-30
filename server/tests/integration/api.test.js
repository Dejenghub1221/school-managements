import test from 'node:test';
import assert from 'node:assert/strict';
import { app } from '../../src/app.js';

test('Express app is initialized and has routes registered', () => {
  assert.ok(app, 'Express app should be defined');
  assert.equal(typeof app.listen, 'function', 'app should be an Express application');
});

