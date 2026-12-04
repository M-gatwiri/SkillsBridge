const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');

const Application = require('../../src/models/Application');

const createApplication = (overrides = {}) =>
  new Application({
    learner: new mongoose.Types.ObjectId(),
    opportunity: new mongoose.Types.ObjectId(),
    ...overrides,
  });

test('Application uses the correct model name', () => {
  assert.equal(Application.modelName, 'Application');
});

test('Application defaults status to Submitted', () => {
  assert.equal(createApplication().status, 'Submitted');
});

test('Application defaults cover letter to an empty string', () => {
  assert.equal(createApplication().coverLetter, '');
});

test('Application defaults status history to an empty array', () => {
  assert.deepEqual(createApplication().statusHistory, []);
});

test('Application accepts valid data', async () => {
  await assert.doesNotReject(createApplication().validate());
});

test('Application requires a learner', async () => {
  await assert.rejects(
    createApplication({ learner: undefined }).validate(),
    { name: 'ValidationError' }
  );
});

test('Application requires an opportunity', async () => {
  await assert.rejects(
    createApplication({ opportunity: undefined }).validate(),
    { name: 'ValidationError' }
  );
});

test('Application rejects invalid statuses', async () => {
  await assert.rejects(
    createApplication({ status: 'Pending' }).validate(),
    { name: 'ValidationError' }
  );
});

test('Application accepts all valid statuses', async () => {
  const statuses = [
    'Submitted',
    'Under Review',
    'Shortlisted',
    'Rejected',
    'Accepted',
    'Withdrawn',
  ];

  for (const status of statuses) {
    await assert.doesNotReject(
      createApplication({ status }).validate()
    );
  }
});

test('Application accepts a valid cover letter', async () => {
  await assert.doesNotReject(
    createApplication({ coverLetter: 'I am interested in this opportunity.' }).validate()
  );
});

test('Application rejects cover letters longer than 2000 characters', async () => {
  await assert.rejects(
    createApplication({ coverLetter: 'A'.repeat(2001) }).validate(),
    { name: 'ValidationError' }
  );
});

test('Application accepts valid status history', async () => {
  const changedBy = new mongoose.Types.ObjectId();

  const application = createApplication({
    statusHistory: [
      {
        status: 'Submitted',
        changedBy,
        note: 'Application received',
      },
    ],
  });

  await assert.doesNotReject(application.validate());
  assert.equal(application.statusHistory[0].status, 'Submitted');
  assert.equal(
    application.statusHistory[0].changedBy.toString(),
    changedBy.toString()
  );
});

test('Application status history requires a status', async () => {
  const application = createApplication({
    statusHistory: [
      {
        changedBy: new mongoose.Types.ObjectId(),
      },
    ],
  });

  await assert.rejects(application.validate(), {
    name: 'ValidationError',
  });
});

test('Application status history requires the user who changed it', async () => {
  const application = createApplication({
    statusHistory: [{ status: 'Submitted' }],
  });

  await assert.rejects(application.validate(), {
    name: 'ValidationError',
  });
});

test('Application status history rejects invalid statuses', async () => {
  const application = createApplication({
    statusHistory: [
      {
        status: 'Pending',
        changedBy: new mongoose.Types.ObjectId(),
      },
    ],
  });

  await assert.rejects(application.validate(), {
    name: 'ValidationError',
  });
});

test('Application status history defaults note to an empty string', () => {
  const application = createApplication({
    statusHistory: [
      {
        status: 'Submitted',
        changedBy: new mongoose.Types.ObjectId(),
      },
    ],
  });

  assert.equal(application.statusHistory[0].note, '');
});

test('Application status history rejects notes longer than 500 characters', async () => {
  const application = createApplication({
    statusHistory: [
      {
        status: 'Submitted',
        changedBy: new mongoose.Types.ObjectId(),
        note: 'A'.repeat(501),
      },
    ],
  });

  await assert.rejects(application.validate(), {
    name: 'ValidationError',
  });
});

test('Application defines a unique learner and opportunity index', () => {
  const indexes = Application.schema.indexes();

  assert.ok(
    indexes.some(
      ([fields, options]) =>
        fields.learner === 1 &&
        fields.opportunity === 1 &&
        options.unique === true
    )
  );
});

test('Application defines an opportunity and status index', () => {
  const indexes = Application.schema.indexes();

  assert.ok(
    indexes.some(
      ([fields]) => fields.opportunity === 1 && fields.status === 1
    )
  );
});

test('Application defines a learner and creation date index', () => {
  const indexes = Application.schema.indexes();

  assert.ok(
    indexes.some(
      ([fields]) => fields.learner === 1 && fields.createdAt === -1
    )
  );
});
