import mongoose from 'mongoose';
import { env } from './env.js';

export const connectDatabase = async () => {
  try {
    const conn = await mongoose.connect(env.MONGODB_URI, {
      autoIndex: true
    });
    console.log(JSON.stringify({
      timestamp: new Date().toISOString(),
      severity: 'info',
      action: 'database.connected',
      database: conn.connection.name,
      host: conn.connection.host
    }));
  } catch (error) {
    console.error(JSON.stringify({
      timestamp: new Date().toISOString(),
      severity: 'error',
      action: 'database.connection_failed',
      error: error.message
    }));
    process.exit(1);
  }
};
