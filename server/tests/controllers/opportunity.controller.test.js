const test = require('node:test');
const assert = require('node:assert/strict');

const { validateOpportunityBody } = require('../../src/controllers/opportunity.controller');

const validBody = () => ({
  title: 'Frontend Internship',
  description: 'Create accessible and responsive user interface components for the platform.',
  category: 'Technology',
  location: 'Nairobi',
  requirements: ['React', 'CSS'],
  type: 'internship',
  applicationDeadline: new Date(Date.now() + 86400000).toISOString(),
  status: 'published',
});

test('validates and normalizes a complete opportunity', () => {
  const updates = validateOpportunityBody(validBody());

  assert.equal(updates.title, 'Frontend Internship');
  assert.deepEqual(updates.requirements, ['React', 'CSS']);
  assert.equal(updates.status, 'published');
  assert.ok(updates.applicationDeadline instanceof Date);
});

test('rejects missing required fields', () => {
  assert.throws(
    () => validateOpportunityBody({ title: 'Frontend Internship' }),
    /description is required/i
  );
});

test('rejects requirements containing non-string values', () => {
  assert.throws(
    () => validateOpportunityBody({ ...validBody(), requirements: ['React', 123] }),
    /array of strings/i
  );
});

test('rejects an invalid opportunity type', () => {
  assert.throws(
    () => validateOpportunityBody({ ...validBody(), type: 'temporary' }),
    /invalid opportunity type/i
  );
});

test('rejects an invalid opportunity status', () => {
  assert.throws(
    () => validateOpportunityBody({ ...validBody(), status: 'archived' }),
    /invalid opportunity status/i
  );
});

test('rejects a past application deadline', () => {
  assert.throws(
    () => validateOpportunityBody({
      ...validBody(),
      applicationDeadline: new Date(Date.now() - 86400000).toISOString(),
    }),
    /deadline must be in the future/i
  );
});

test('rejects an invalid application deadline', () => {
  assert.throws(
    () => validateOpportunityBody({ ...validBody(), applicationDeadline: 'not-a-date' }),
    /invalid application deadline/i
  );
});

test('allows partial updates with at least one valid field', () => {
  const updates = validateOpportunityBody({ title: 'Updated Internship' }, true);
  assert.deepEqual(updates, { title: 'Updated Internship' });
});

test('rejects partial updates with no recognized fields', () => {
  const updates = validateOpportunityBody({ employer: 'other-user' }, true);
  assert.deepEqual(updates, {});
});
