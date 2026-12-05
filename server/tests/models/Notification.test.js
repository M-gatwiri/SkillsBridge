const test = require('node:test');
const assert = require('node:assert/strict');
const Notification = require('../../src/models/Notification');

test('notification validates required fields', async () => {
  const notification = new Notification({ recipient: '507f1f77bcf86cd799439011', type: 'mentorship', title: 'Request update', message: 'Your mentorship request was accepted.' });
  await assert.doesNotReject(() => notification.validate());
});

test('notification rejects invalid type', async () => {
  const notification = new Notification({ recipient: '507f1f77bcf86cd799439011', type: 'unknown', title: 'Test', message: 'Test message' });
  await notification.validate().then(() => assert.fail('Should reject'), (error) => assert.ok(error.errors.type));
});
