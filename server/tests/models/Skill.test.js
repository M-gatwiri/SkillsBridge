
const test = require('node:test');
const assert = require('node:assert/strict');

const Skill = require('../../src/models/Skill');

test('Skill model uses the correct collection model name', () => {
  assert.equal(Skill.modelName, 'Skill');
});

test('Skill model requires a name', async () => {
  const skill = new Skill({
    category: 'Frontend Development',
    createdBy: '6b114eb1438b4a3fe09551f2',
  });

  await assert.rejects(skill.validate(), {
    name: 'ValidationError',
  });
});

test('Skill model requires a category', async () => {
  const skill = new Skill({
    name: 'React',
    createdBy: '6b114eb1438b4a3fe09551f2',
  });

  await assert.rejects(skill.validate(), {
    name: 'ValidationError',
  });
});

test('Skill model defaults isActive to true', () => {
  const skill = new Skill({
    name: 'React',
    category: 'Frontend Development',
    createdBy: '6b114eb1438b4a3fe09551f2',
  });

  assert.equal(skill.isActive, true);
});

test('Skill model defaults description to an empty string', () => {
  const skill = new Skill({
    name: 'React',
    category: 'Frontend Development',
    createdBy: '6b114eb1438b4a3fe09551f2',
  });

  assert.equal(skill.description, '');
});

test('Skill model rejects names shorter than two characters', async () => {
  const skill = new Skill({
    name: 'R',
    category: 'Frontend Development',
    createdBy: '6b114eb1438b4a3fe09551f2',
  });

  await assert.rejects(skill.validate(), {
    name: 'ValidationError',
  });
});

test('Skill model rejects descriptions longer than 300 characters', async () => {
  const skill = new Skill({
    name: 'React',
    description: 'A'.repeat(301),
    category: 'Frontend Development',
    createdBy: '6b114eb1438b4a3fe09551f2',
  });

  await assert.rejects(skill.validate(), {
    name: 'ValidationError',
  });
});
