const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');

const LearningResource = require('../../src/models/LearningResource');

const createResource = (overrides = {}) =>
  new LearningResource({
    title: 'React Fundamentals',
    description: 'Learn the fundamentals of building interfaces with React.',
    url: 'https://react.dev/learn',
    provider: 'React',
    type: 'Documentation',
    createdBy: new mongoose.Types.ObjectId(),
    ...overrides,
  });

test('Learning resource uses the correct model name', () => {
  assert.equal(LearningResource.modelName, 'LearningResource');
});

test('Learning resource defaults level to Beginner', () => {
  assert.equal(createResource().level, 'Beginner');
});

test('Learning resource defaults skills to an empty array', () => {
  assert.deepEqual(createResource().skills, []);
});

test('Learning resource defaults isFree to true', () => {
  assert.equal(createResource().isFree, true);
});

test('Learning resource defaults isActive to true', () => {
  assert.equal(createResource().isActive, true);
});

test('Learning resource accepts a valid skill reference', () => {
  const skillId = new mongoose.Types.ObjectId();
  const resource = createResource({ skills: [skillId] });

  assert.equal(resource.skills[0].toString(), skillId.toString());
});

test('Learning resource requires a title', async () => {
  await assert.rejects(
    createResource({ title: '' }).validate(),
    { name: 'ValidationError' }
  );
});

test('Learning resource requires a description', async () => {
  await assert.rejects(
    createResource({ description: '' }).validate(),
    { name: 'ValidationError' }
  );
});

test('Learning resource requires a URL', async () => {
  await assert.rejects(
    createResource({ url: '' }).validate(),
    { name: 'ValidationError' }
  );
});

test('Learning resource rejects invalid URLs', async () => {
  await assert.rejects(
    createResource({ url: 'not-a-valid-url' }).validate(),
    { name: 'ValidationError' }
  );
});

test('Learning resource rejects non-HTTP URLs', async () => {
  await assert.rejects(
    createResource({ url: 'ftp://example.com/resource' }).validate(),
    { name: 'ValidationError' }
  );
});

test('Learning resource accepts HTTPS URLs', async () => {
  await assert.doesNotReject(createResource().validate());
});

test('Learning resource rejects invalid resource types', async () => {
  await assert.rejects(
    createResource({ type: 'Podcast' }).validate(),
    { name: 'ValidationError' }
  );
});

test('Learning resource rejects invalid levels', async () => {
  await assert.rejects(
    createResource({ level: 'Expert' }).validate(),
    { name: 'ValidationError' }
  );
});

test('Learning resource requires a creator', async () => {
  await assert.rejects(
    createResource({ createdBy: undefined }).validate(),
    { name: 'ValidationError' }
  );
});

test('Learning resource rejects titles shorter than two characters', async () => {
  await assert.rejects(
    createResource({ title: 'R' }).validate(),
    { name: 'ValidationError' }
  );
});

test('Learning resource rejects descriptions shorter than ten characters', async () => {
  await assert.rejects(
    createResource({ description: 'Too short' }).validate(),
    { name: 'ValidationError' }
  );
});

test('Learning resource rejects titles longer than 150 characters', async () => {
  await assert.rejects(
    createResource({ title: 'A'.repeat(151) }).validate(),
    { name: 'ValidationError' }
  );
});

test('Learning resource rejects descriptions longer than 1000 characters', async () => {
  await assert.rejects(
    createResource({ description: 'A'.repeat(1001) }).validate(),
    { name: 'ValidationError' }
  );
});
