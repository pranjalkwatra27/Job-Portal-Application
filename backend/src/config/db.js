import mongoose from 'mongoose';

let isShuttingDown = false;

export const connectDB = async (retries = 5, delay = 2000) => {
  const uri = process.env.MONGO_URI || process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/pathlit_db';

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const conn = await mongoose.connect(uri, {
        autoIndex: true,
        serverSelectionTimeoutMS: 5000,
      });

      console.log(`Connected to MongoDB at ${conn.connection.host}/${conn.connection.name}`);
      return conn;
    } catch (error) {
      console.error(`MongoDB connection attempt ${attempt} failed: ${error.message}`);
      if (attempt === retries) {
        process.exit(1);
      }
      const backoff = delay * Math.pow(1.5, attempt - 1);
      await new Promise((resolve) => setTimeout(resolve, backoff));
    }
  }
};

mongoose.connection.on('disconnected', () => {
  if (!isShuttingDown) {
    console.warn('MongoDB connection lost. Reconnecting...');
  }
});

mongoose.connection.on('error', (err) => {
  console.error(`MongoDB error: ${err.message}`);
});

export const closeDB = async () => {
  isShuttingDown = true;
  try {
    await mongoose.connection.close();
  } catch (err) {
    console.error('Error closing MongoDB connection:', err.message);
  }
};
