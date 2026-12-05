const normalize = (value) =>
  String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

const asNormalizedSet = (values) =>
  new Set((Array.isArray(values) ? values : []).map(normalize).filter(Boolean));

const intersect = (left, right) =>
  [...left].filter((value) => right.has(value));

const calculateMentorMatch = (mentor, learner, requestedSkills = []) => {
  const expertise = asNormalizedSet(mentor.expertise);
  const skills = asNormalizedSet(mentor.skills);
  const interests = asNormalizedSet(learner.careerInterests);
  const requested = asNormalizedSet(requestedSkills);

  const expertiseMatches = intersect(expertise, interests);
  const skillMatches = intersect(skills, interests);
  const requestedMatches = intersect(skills, requested);

  let score = 0;
  score += expertiseMatches.length * 3;
  score += skillMatches.length * 2;
  score += requestedMatches.length * 3;

  const mentorLocation = normalize(mentor.userLocation || learner.mentorLocation);
  const learnerLocation = normalize(learner.location);
  if (mentorLocation && learnerLocation && mentorLocation === learnerLocation) score += 1;

  if (Number.isFinite(mentor.yearsOfExperience)) {
    score += Math.min(mentor.yearsOfExperience / 10, 2);
  }

  const maxPossible =
    Math.max(interests.size * 3, 1) +
    Math.max(interests.size * 2, 1) +
    Math.max(requested.size * 3, 1) + 3;

  const matchScore = Math.min(100, Math.round((score / maxPossible) * 100));

  return {
    score,
    matchScore,
    matchedExpertise: expertiseMatches,
    matchedSkills: [...new Set([...skillMatches, ...requestedMatches])],
  };
};

const rankMentorMatches = (mentors, learner, requestedSkills = []) =>
  mentors
    .map((mentor) => {
      const plain = mentor.toObject ? mentor.toObject() : { ...mentor };
      const user = plain.user || {};
      const learnerLocation = learner.location;

      const match = calculateMentorMatch(
        {
          ...plain,
          userLocation: user.location,
          yearsOfExperience: plain.yearsOfExperience,
        },
        {
          careerInterests: learner.careerInterests,
          location: learnerLocation,
        },
        requestedSkills
      );

      return {
        mentor: plain,
        match,
      };
    })
    .sort((left, right) =>
      right.match.matchScore - left.match.matchScore ||
      right.match.score - left.match.score
    );

module.exports = {
  normalize,
  calculateMentorMatch,
  rankMentorMatches,
};
