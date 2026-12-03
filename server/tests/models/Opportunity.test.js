const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');

const Opportunity = require('../../src/models/Opportunity');

const createOpportunity = (overrides = {}) =>
  new Opportunity({
    title: 'Frontend Developer Internship',
    description:
      'Work with our development team to build and maintain web applications.',
    organization: 'SkillsBridge Technologies',
    type: 'Internship',
    applicationDeadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    createdBy: new mongoose.Types.ObjectId(),
    ...overrides,
  });

test('Opportunity uses the correct model name', () => {
  assert.equal(Opportunity.modelName, 'Opportunity');
});

test('Opportunity defaults status to Draft', () => {
  assert.equal(createOpportunity().status, 'Draft');
});

test('Opportunity defaults work mode to On-site', () => {
  assert.equal(createOpportunity().workMode, 'On-site');
});

test('Opportunity defaults experience level to Entry Level', () => {
  assert.equal(createOpportunity().experienceLevel, 'Entry Level');
});

test('Opportunity defaults location to Not specified', () => {
  assert.equal(createOpportunity().location, 'Not specified');
});

test('Opportunity defaults required skills to an empty array', () => {
  assert.deepEqual(createOpportunity().requiredSkills, []);
});

test('Opportunity accepts valid skill references', () => {
  const skillId = new mongoose.Types.ObjectId();
  const opportunity = createOpportunity({ requiredSkills: [skillId] });

  assert.equal(
    opportunity.requiredSkills[0].toString(),
    skillId.toString()
  );
});

test('Opportunity accepts valid data', async () => {
  await assert.doesNotReject(createOpportunity().validate());
});

test('Opportunity requires a title', async () => {
  await assert.rejects(
    createOpportunity({ title: '' }).validate(),
    { name: 'ValidationError' }
  );
});

test('Opportunity requires a description', async () => {
  await assert.rejects(
    createOpportunity({ description: '' }).validate(),
    { name: 'ValidationError' }
  );
});

test('Opportunity requires an organization', async () => {
  await assert.rejects(
    createOpportunity({ organization: '' }).validate(),
    { name: 'ValidationError' }
  );
});

test('Opportunity requires a type', async () => {
  await assert.rejects(
    createOpportunity({ type: undefined }).validate(),
    { name: 'ValidationError' }
  );
});

test('Opportunity rejects invalid types', async () => {
  await assert.rejects(
    createOpportunity({ type: 'Scholarship' }).validate(),
    { name: 'ValidationError' }
  );
});

test('Opportunity rejects invalid work modes', async () => {
  await assert.rejects(
    createOpportunity({ workMode: 'Flexible' }).validate(),
    { name: 'ValidationError' }
  );
});

test('Opportunity rejects invalid experience levels', async () => {
  await assert.rejects(
    createOpportunity({ experienceLevel: 'Expert' }).validate(),
    { name: 'ValidationError' }
  );
});

test('Opportunity rejects invalid statuses', async () => {
  await assert.rejects(
    createOpportunity({ status: 'Archived' }).validate(),
    { name: 'ValidationError' }
  );
});

test('Opportunity requires an application deadline', async () => {
  await assert.rejects(
    createOpportunity({ applicationDeadline: undefined }).validate(),
    { name: 'ValidationError' }
  );
});

test('Opportunity rejects past application deadlines', async () => {
  await assert.rejects(
    createOpportunity({
      applicationDeadline: new Date(Date.now() - 24 * 60 * 60 * 1000),
    }).validate(),
    { name: 'ValidationError' }
  );
});

test('Opportunity requires a creator', async () => {
  await assert.rejects(
    createOpportunity({ createdBy: undefined }).validate(),
    { name: 'ValidationError' }
  );
});

test('Opportunity rejects titles shorter than three characters', async () => {
  await assert.rejects(
    createOpportunity({ title: 'AB' }).validate(),
    { name: 'ValidationError' }
  );
});

test('Opportunity rejects descriptions shorter than twenty characters', async () => {
  await assert.rejects(
    createOpportunity({ description: 'Too short' }).validate(),
    { name: 'ValidationError' }
  );
});

test('Opportunity rejects titles longer than 150 characters', async () => {
  await assert.rejects(
    createOpportunity({ title: 'A'.repeat(151) }).validate(),
    { name: 'ValidationError' }
  );
});

test('Opportunity rejects descriptions longer than 3000 characters', async () => {
  await assert.rejects(
    createOpportunity({ description: 'A'.repeat(3001) }).validate(),
    { name: 'ValidationError' }
  );
});

test('Opportunity rejects organization names longer than 120 characters', async () => {
  await assert.rejects(
    createOpportunity({ organization: 'A'.repeat(121) }).validate(),
    { name: 'ValidationError' }
  );
});
