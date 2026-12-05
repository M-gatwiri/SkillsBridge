const test = require('node:test');
const assert = require('node:assert/strict');

const { updateUserStatus, updateOrganizationStatus } = require('../../src/controllers/admin.controller');

const run = (controller, req) => new Promise((resolve) => {
  let done = false;
  const res = { statusCode: 200, status(code) { this.statusCode = code; return this }, json(body) { done = true; resolve({ error: null, body }); } };
  Promise.resolve(controller(req, res, (error) => { if (!done) resolve({ error, body: null }); })).catch((error) => resolve({ error, body: null }));
});

test('rejects invalid user status', async () => {
  const { error } = await run(updateUserStatus, { body: { isActive: 'maybe' }, params: { id: '1' } });
  assert.equal(error.statusCode, 400);
});

test('rejects invalid organization verification status', async () => {
  const { error } = await run(updateOrganizationStatus, { body: { verificationStatus: 'unknown' }, params: { id: '1' } });
  assert.equal(error.statusCode, 400);
});
