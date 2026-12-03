const validateEnv = () => {
  const requiredVariables = ['MONGODB_URI'];

  const missingVariables = requiredVariables.filter(
    (variable) => !process.env[variable]
  );

  if (missingVariables.length > 0) {
    console.error(
      `Missing required environment variables: ${missingVariables.join(', ')}`
    );

    process.exit(1);
  }
};

module.exports = validateEnv;
