const test = require('node:test');
const assert = require('node:assert/strict');
const { getAdminDashboard, getAnalytics } = require('../../src/controllers/dashboard.controller');

test('admin dashboard controller is exported', () => assert.equal(typeof getAdminDashboard, 'function'));
test('analytics controller is exported', () => assert.equal(typeof getAnalytics, 'function'));
