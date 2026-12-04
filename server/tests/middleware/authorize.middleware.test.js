const test = require('node:test');
const assert = require('node:assert/strict');

const { authorize } = require('../../src/middleware/authorize.middleware');

const runMiddleware = (middleware, user) =>
  new Promise((resolve) => {
    middleware({ user }, {}, (error) => {
      resolve(error || null);
    });
  });

test('allows a user with an authorized role', async () => {
  const error = await runMiddleware(authorize('learner'), {
    role: 'learner',
  });

  assert.equal(error, null);
});

test('allows an admin when admin access is required', async () => {
  const error = await runMiddleware(authorize('admin'), {
    role: 'admin',
  });

  assert.equal(error, null);
});

test('rejects a user with an unauthorized role', async () => {
  const error = await runMiddleware(authorize('admin'), {
    role: 'learner',
  });

  assert.equal(error.statusCode, 403);
});

test('rejects a request without an authenticated user', async () => {
  const error = await runMiddleware(authorize('admin'), undefined);

  assert.equal(error.statusCode, 401);
});

test('rejects authorization configured without roles', () => {
  assert.throws(() => authorize(), /valid user roles/);
});

test('rejects authorization configured with an invalid role', () => {
  assert.throws(() => authorize('superadmin'), /valid user roles/);
});
