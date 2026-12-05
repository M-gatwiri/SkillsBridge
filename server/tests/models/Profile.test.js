const test = require('node:test');
const assert = require('node:assert/strict');

const Organization = require('../../src/models/Organization');
const EmployerProfile = require('../../src/models/EmployerProfile');
const MentorProfile = require('../../src/models/MentorProfile');

test('organization requires a name and owner', async () => {
  const organization = new Organization({});
  await organization.validate().then(
    () => assert.fail('Organization validation should fail'),
    (error) => {
      assert.ok(error.errors.owner);
      assert.ok(error.errors.name);
    }
  );
});

test('organization rejects an invalid verification status', async () => {
  const organization = new Organization({
    owner: '507f1f77bcf86cd799439011',
    name: 'Example Org',
    verificationStatus: 'unknown',
  });

  await organization.validate().then(
    () => assert.fail('Verification validation should fail'),
    (error) => assert.ok(error.errors.verificationStatus)
  );
});

test('employer profile requires a user', async () => {
  const profile = new EmployerProfile({});
  await profile.validate().then(
    () => assert.fail('Employer profile validation should fail'),
    (error) => assert.ok(error.errors.user)
  );
});

test('mentor profile accepts expertise and skills arrays', async () => {
  const profile = new MentorProfile({
    user: '507f1f77bcf86cd799439011',
    expertise: ['Career planning'],
    skills: ['Leadership'],
    yearsOfExperience: 5,
  });

  await assert.doesNotReject(() => profile.validate());
  assert.deepEqual(profile.expertise, ['Career planning']);
  assert.deepEqual(profile.skills, ['Leadership']);
});

test('mentor profile rejects negative experience', async () => {
  const profile = new MentorProfile({
    user: '507f1f77bcf86cd799439011',
    yearsOfExperience: -1,
  });

  await profile.validate().then(
    () => assert.fail('Experience validation should fail'),
    (error) => assert.ok(error.errors.yearsOfExperience)
  );
});
