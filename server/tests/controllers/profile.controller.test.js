const test = require('node:test');
const assert = require('node:assert/strict');

const {
  upsertOrganization,
  upsertEmployerProfile,
  upsertMentorProfile,
} = require('../../src/controllers/profile.controller');

const runController = (controller, req) =>
  new Promise((resolve) => {
    let nextValue = null;
    let completed = false;
    const res = {
      statusCode: 200,
      body: null,
      status(code) { this.statusCode = code; return this; },
      json(body) { this.body = body; completed = true; resolve({ error: null, res: this }); },
    };

    Promise.resolve(controller(req, res, (error) => {
      nextValue = error;
      if (!completed) resolve({ error: nextValue, res });
    })).catch((error) => {
      nextValue = error;
      if (!completed) resolve({ error: nextValue, res });
    });
  });

test('organization creation rejects a missing name', async () => {
  const { error } = await runController(upsertOrganization, {
    body: {},
    user: { _id: '507f1f77bcf86cd799439011' },
  });

  assert.equal(error.statusCode, 400);
  assert.match(error.message, /name/i);
});

test('organization creation rejects an invalid size', async () => {
  const { error } = await runController(upsertOrganization, {
    body: { name: 'Example Org', size: 'huge' },
    user: { _id: '507f1f77bcf86cd799439011' },
  });

  assert.equal(error.statusCode, 400);
  assert.match(error.message, /size/i);
});

test('mentor profile rejects string arrays with non-string values', async () => {
  const { error } = await runController(upsertMentorProfile, {
    body: { skills: ['Leadership', 42] },
    user: { _id: '507f1f77bcf86cd799439011' },
  });

  assert.equal(error.statusCode, 400);
  assert.match(error.message, /array of strings/i);
});

test('mentor profile rejects negative experience', async () => {
  const { error } = await runController(upsertMentorProfile, {
    body: { yearsOfExperience: -2 },
    user: { _id: '507f1f77bcf86cd799439011' },
  });

  assert.equal(error.statusCode, 400);
  assert.match(error.message, /non-negative integer/i);
});

test('employer profile rejects non-string fields', async () => {
  const { error } = await runController(upsertEmployerProfile, {
    body: { title: 42 },
    user: { _id: '507f1f77bcf86cd799439011' },
  });

  assert.equal(error.statusCode, 400);
  assert.match(error.message, /must be a string/i);
});
