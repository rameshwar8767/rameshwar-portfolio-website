import mongoose from 'mongoose';
import { config } from './env.js';

let isConnected = false;
let connectionPromise = null;

export const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    isConnected = true;
    return;
  }

  if (connectionPromise) {
    return connectionPromise;
  }

  if (!config.mongoUri) {
    console.error('❌ MONGODB_URI is not defined in environment variables.');
    return;
  }

  connectionPromise = (async () => {
    try {
      const conn = await mongoose.connect(config.mongoUri, {
        serverSelectionTimeoutMS: 15000,
        connectTimeoutMS: 15000,
        socketTimeoutMS: 45000,
      });

      isConnected = conn.connection.readyState === 1;
      console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
      isConnected = false;
      console.error(`❌ MongoDB connection error: ${error.message}`);
      // In non-serverless production containers, throw so orchestrator knows and restarts
      if (config.isProduction && !process.env.VERCEL) {
        throw error;
      }
    } finally {
      connectionPromise = null;
    }
  })();

  return connectionPromise;
};

mongoose.connection.on('disconnected', () => {
  isConnected = false;
  console.warn('⚠️ MongoDB disconnected.');
});

mongoose.connection.on('reconnected', () => {
  isConnected = true;
  console.log('🔄 MongoDB reconnected.');
});

export const getDBStatus = () => {
  const state = mongoose.connection.readyState;
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting'
  };
  return {
    status: states[state] || 'unknown',
    connected: state === 1
  };
};

export const closeDB = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
    console.log('MongoDB connection closed cleanly.');
  }
};
