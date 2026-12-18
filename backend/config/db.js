import mongoose from 'mongoose';

let lastConnectionError = null;

export const isDbConnected = () => mongoose.connection.readyState === 1;

export const getDbError = () => lastConnectionError;

export const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (!uri || uri.includes('<db_password>')) {
    lastConnectionError = 'MONGODB_URI still contains <db_password> placeholder. Update backend/.env with your real MongoDB Atlas password.';
    console.warn('\n⚠️  MongoDB not connected yet:');
    console.warn('   Open backend/.env and replace <db_password> with your MongoDB Atlas password for chongyean742_db_user.\n');
    return false;
  }

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 6000,
      maxPoolSize: 50,
      minPoolSize: 5,
    });
    lastConnectionError = null;
    console.log(`✅ MongoDB Connected: ${conn.connection.host} (DB: ${conn.connection.name})`);
    return true;
  } catch (error) {
    lastConnectionError = error.message;
    console.error(`❌ MongoDB connection failed: ${error.message}`);
    return false;
  }
};
