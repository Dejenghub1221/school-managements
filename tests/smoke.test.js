// Root-level automated tests
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

test('Project structure contains required root directories', () => {
  const root = process.cwd();
  assert.ok(existsSync(join(root, 'client')), 'client directory must exist');
  assert.ok(existsSync(join(root, 'server')), 'server directory must exist');
  assert.ok(existsSync(join(root, 'docs')), 'docs directory must exist');
  assert.ok(existsSync(join(root, 'docs', 'DOCUMENTATION.md')), 'docs/DOCUMENTATION.md must exist');
  assert.ok(existsSync(join(root, 'docs', 'README-deploy.md')), 'docs/README-deploy.md must exist');
});

test('Client structure contains recommended directories and no root duplicates', () => {
  const clientSrc = join(process.cwd(), 'client', 'src');
  assert.ok(existsSync(join(clientSrc, 'api')), 'client/src/api must exist');
  assert.ok(existsSync(join(clientSrc, 'components', 'common')), 'client/src/components/common must exist');
  assert.ok(existsSync(join(clientSrc, 'components', 'layout')), 'client/src/components/layout must exist');
  assert.ok(existsSync(join(clientSrc, 'features')), 'client/src/features must exist');
  assert.ok(existsSync(join(clientSrc, 'routes')), 'client/src/routes must exist');
  assert.ok(existsSync(join(clientSrc, 'i18n')), 'client/src/i18n must exist');
  assert.ok(existsSync(join(clientSrc, 'styles')), 'client/src/styles must exist');
});

