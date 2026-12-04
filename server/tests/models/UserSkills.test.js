
const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');

const User = require('../../src/models/User');

const createUser = (skills = []) =>
  new User({
    name: 'Test Learner',
    email: 'learner@example.com',
    password: 'TestPass123!',
    skills,
  });

test('User skills default to an empty array', () => {
  const user = createUser();

  assert.deepEqual(user.skills, []);
});

test('User skill defaults proficiency to Beginner', () => {
  const user = createUser([
    {
      skill: new mongoose.Types.ObjectId(),
    },
  ]);

  assert.equal(user.skills[0].proficiency, 'Beginner');
});

test('User skill defaults isLearning to false', () => {
  const user = createUser([
    {
      skill: new mongoose.Types.ObjectId(),
    },
  ]);

  assert.equal(user.skills[0].isLearning, false);
});

test('User skill accepts a valid proficiency level', () => {
  const user = createUser([
    {
      skill: new mongoose.Types.ObjectId(),
      proficiency: 'Advanced',
    },
  ]);

  assert.equal(user.skills[0].proficiency, 'Advanced');
});

test('User skill rejects an invalid proficiency level', async () => {
  const user = createUser([
    {
      skill: new mongoose.Types.ObjectId(),
      proficiency: 'Professional',
    },
  ]);

  await assert.rejects(user.validate(), {
    name: 'ValidationError',
  });
});

test('User skill requires a skill reference', async () => {
  const user = createUser([
    {
      proficiency: 'Beginner',
    },
  ]);

  await assert.rejects(user.validate(), {
    name: 'ValidationError',
  });
});

test('User skill accepts a boolean learning status', () => {
  const user = createUser([
    {
      skill: new mongoose.Types.ObjectId(),
      isLearning: true,
    },
  ]);

  assert.equal(user.skills[0].isLearning, true);
});
