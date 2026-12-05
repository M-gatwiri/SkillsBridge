const test = require('node:test');
const assert = require('node:assert/strict');

const {
  normalize,
  calculateMentorMatch,
  rankMentorMatches,
} = require('../../src/services/mentorMatching.service');

test('normalizes text for matching', () => {
  assert.equal(normalize('  Career & Technology! '), 'career technology');
});

test('calculates expertise and skill matches', () => {
  const match = calculateMentorMatch(
    {
      expertise: ['Career Planning'],
      skills: ['Leadership', 'Communication'],
      yearsOfExperience: 5,
    },
    { careerInterests: ['Career Planning', 'Leadership'], location: 'Nairobi' },
    ['Communication']
  );

  assert.ok(match.matchScore > 0);
  assert.deepEqual(match.matchedExpertise, ['career planning']);
  assert.ok(match.matchedSkills.includes('leadership'));
  assert.ok(match.matchedSkills.includes('communication'));
});

test('ranks better matches first', () => {
  const learner = {
    careerInterests: ['Web Development'],
    location: 'Nairobi',
  };

  const mentors = [
    {
      toObject() {
        return {
          expertise: ['Finance'],
          skills: ['Accounting'],
          yearsOfExperience: 1,
          user: { name: 'Low Match', location: 'Mombasa' },
        };
      },
    },
    {
      toObject() {
        return {
          expertise: ['Web Development'],
          skills: ['JavaScript'],
          yearsOfExperience: 8,
          user: { name: 'Best Match', location: 'Nairobi' },
        };
      },
    },
  ];

  const ranked = rankMentorMatches(mentors, learner);

  assert.equal(ranked[0].mentor.user.name, 'Best Match');
  assert.ok(ranked[0].match.matchScore >= ranked[1].match.matchScore);
});

test('returns a score of zero for no overlap', () => {
  const match = calculateMentorMatch(
    { expertise: ['Finance'], skills: ['Accounting'], yearsOfExperience: 0 },
    { careerInterests: ['Health'], location: '' },
    []
  );

  assert.equal(match.score, 0);
  assert.equal(match.matchScore, 0);
});
