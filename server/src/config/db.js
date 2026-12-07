const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const connection = await mongoose.connect(process.env.MONGODB_URI, {
      // Fail startup promptly when MongoDB is unavailable. Never include the
      // URI in logs because it may contain credentials.
      serverSelectionTimeoutMS: 5000,
    });

    console.log(`MongoDB connected: ${connection.connection.host}`);
  } catch (error) {
    throw new Error(
      `MongoDB connection failed (${error.name || 'connection error'}). Check that MongoDB is running and MONGODB_URI points to a reachable database.`,
      { cause: error }
    );
  }
};

module.exports = connectDB;
