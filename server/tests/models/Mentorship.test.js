const test = require('node:test');
const assert = require('node:assert/strict');
const MentorshipRequest = require('../../src/models/MentorshipRequest');
const MentorshipSession = require('../../src/models/MentorshipSession');

const id = '507f1f77bcf86cd799439011';

test('mentorship request validates required users and message', async () => {
  const request = new MentorshipRequest({ learner: id, mentor: id, mentorProfile: id, message: 'I would like career guidance.' });
  await assert.doesNotReject(() => request.validate());
});

test('mentorship request rejects short message', async () => {
  const request = new MentorshipRequest({ learner: id, mentor: id, mentorProfile: id, message: 'Short' });
  await request.validate().then(() => assert.fail('Should reject'), (error) => assert.ok(error.errors.message));
});

test('mentorship session requires future scheduling data', async () => {
  const session = new MentorshipSession({ request: id, learner: id, mentor: id, scheduledAt: new Date(Date.now() + 86400000), durationMinutes: 60 });
  await assert.doesNotReject(() => session.validate());
});

test('mentorship session rejects invalid duration', async () => {
  const session = new MentorshipSession({ request: id, learner: id, mentor: id, scheduledAt: new Date(Date.now() + 86400000), durationMinutes: 5 });
  await session.validate().then(() => assert.fail('Should reject'), (error) => assert.ok(error.errors.durationMinutes));
});
