const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');

const CareerPath = require('../../src/models/CareerPath');

const createCareerPath = (overrides = {}) =>
  new CareerPath({
    name: 'Frontend Developer',
    description: 'Builds user interfaces and interactive web applications.',
    category: 'Technology',
    createdBy: new mongoose.Types.ObjectId(),
    ...overrides,
  });

test('Career path defaults experience level to Entry Level', () => {
  const careerPath = createCareerPath();
  assert.equal(careerPath.experienceLevel, 'Entry Level');
});

test('Career path defaults required skills to an empty array', () => {
  const careerPath = createCareerPath();
  assert.deepEqual(careerPath.requiredSkills, []);
});

test('Career path defaults to active', () => {
  const careerPath = createCareerPath();
  assert.equal(careerPath.isActive, true);
});

test('Career path accepts a valid required skill reference', () => {
  const skillId = new mongoose.Types.ObjectId();

  const careerPath = createCareerPath({
    requiredSkills: [{ skill: skillId }],
  });

  assert.equal(
    careerPath.requiredSkills[0].skill.toString(),
    skillId.toString()
  );
  assert.equal(careerPath.requiredSkills[0].importance, 'Required');
});

test('Career path accepts Recommended skill importance', () => {
  const careerPath = createCareerPath({
    requiredSkills: [{
      skill: new mongoose.Types.ObjectId(),
      importance: 'Recommended',
    }],
  });

  assert.equal(careerPath.requiredSkills[0].importance, 'Recommended');
});

test('Career path rejects invalid skill importance', async () => {
  const careerPath = createCareerPath({
    requiredSkills: [{
      skill: new mongoose.Types.ObjectId(),
      importance: 'Optional',
    }],
  });

  await assert.rejects(careerPath.validate(), {
    name: 'ValidationError',
  });
});

test('Career path rejects invalid experience levels', async () => {
  const careerPath = createCareerPath({
    experienceLevel: 'Expert',
  });

  await assert.rejects(careerPath.validate(), {
    name: 'ValidationError',
  });
});

test('Career path requires a name', async () => {
  const careerPath = createCareerPath({ name: '' });

  await assert.rejects(careerPath.validate(), {
    name: 'ValidationError',
  });
});

test('Career path requires a description', async () => {
  const careerPath = createCareerPath({ description: '' });

  await assert.rejects(careerPath.validate(), {
    name: 'ValidationError',
  });
});

test('Career path requires a creator', async () => {
  const careerPath = createCareerPath({ createdBy: undefined });

  await assert.rejects(careerPath.validate(), {
    name: 'ValidationError',
  });
});
