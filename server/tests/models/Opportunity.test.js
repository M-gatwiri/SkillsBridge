const test = require('node:test');
const assert = require('node:assert/strict');

const Opportunity = require('../../src/models/Opportunity');

const validOpportunity = () => ({
  employer: '507f1f77bcf86cd799439011',
  organization: '507f191e810c19729de860ea',
  title: 'Software Engineering Intern',
  description: 'Build, test, and document web application features with the engineering team.',
  category: 'Software Development',
  location: 'Nairobi',
  requirements: ['JavaScript', 'Git'],
  type: 'internship',
  applicationDeadline: new Date(Date.now() + 86400000),
});

test('opportunity accepts valid required fields', async () => {
  const opportunity = new Opportunity(validOpportunity());
  await assert.doesNotReject(() => opportunity.validate());
});

test('opportunity requires employer and organization ownership', async () => {
  const opportunity = new Opportunity({ ...validOpportunity(), employer: undefined, organization: undefined });

  await opportunity.validate().then(
    () => assert.fail('Opportunity validation should fail'),
    (error) => {
      assert.ok(error.errors.employer);
      assert.ok(error.errors.organization);
    }
  );
});

test('opportunity rejects an invalid type', async () => {
  const opportunity = new Opportunity({ ...validOpportunity(), type: 'other' });

  await opportunity.validate().then(
    () => assert.fail('Opportunity type validation should fail'),
    (error) => assert.ok(error.errors.type)
  );
});

test('opportunity rejects an invalid status', async () => {
  const opportunity = new Opportunity({ ...validOpportunity(), status: 'archived' });

  await opportunity.validate().then(
    () => assert.fail('Opportunity status validation should fail'),
    (error) => assert.ok(error.errors.status)
  );
});

test('opportunity requires a sufficiently detailed description', async () => {
  const opportunity = new Opportunity({ ...validOpportunity(), description: 'Short' });

  await opportunity.validate().then(
    () => assert.fail('Description validation should fail'),
    (error) => assert.ok(error.errors.description)
  );
});
