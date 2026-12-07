const test = require('node:test');
const assert = require('node:assert/strict');

const { optionalProtect } = require('../../src/middleware/auth.middleware');

const runMiddleware = (headers = {}) =>
  new Promise((resolve) => {
    optionalProtect({ headers }, {}, (error) => resolve(error || null));
  });

test('optional authentication allows anonymous public opportunity reads', async () => {
  const error = await runMiddleware();

  assert.equal(error, null);
});

test('optional authentication rejects an invalid supplied token', async () => {
  const error = await runMiddleware({ authorization: 'Bearer invalid.token' });

  assert.equal(error.statusCode, 401);
});
