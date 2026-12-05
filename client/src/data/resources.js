export const resources = [
  ['Learn web development', 'MDN', ['HTML', 'CSS', 'JavaScript', 'API Integration'], 'https://developer.mozilla.org/en-US/docs/Learn_web_development'],
  ['React Quick Start', 'React', ['React'], 'https://react.dev/learn'],
  ['Pro Git', 'Git', ['Git'], 'https://git-scm.com/book/en/v2'],
  ['Getting Started with Vitest', 'Vitest', ['Testing'], 'https://vitest.dev/guide/'],
  ['Excel help and learning', 'Microsoft Support', ['Excel'], 'https://support.microsoft.com/en-us/excel/'],
  ['PostgreSQL tutorial', 'PostgreSQL', ['SQL'], 'https://www.postgresql.org/docs/current/tutorial.html'],
  ['Statistics and probability', 'Khan Academy', ['Statistics'], 'https://www.khanacademy.org/math/statistics-probability'],
  ['The Python Tutorial', 'Python', ['Python'], 'https://docs.python.org/3/tutorial/'],
  ['Training for Power BI', 'Microsoft Learn', ['Data Visualization'], 'https://learn.microsoft.com/en-us/training/powerplatform/power-bi'],
].map(([title, provider, skills, url]) => ({ title, provider, skills, url }))
