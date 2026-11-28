import mongoose from 'mongoose';
import { config, validateEnv } from '../config/env.js';
import Admin from '../models/Admin.js';

validateEnv();

const seedAdmin = async () => {
  try {
    console.log('Connecting to database for seeding...');
    await mongoose.connect(config.mongoUri);
    console.log('Connected to MongoDB.');

    const adminEmail = config.adminEmail;
    const adminPassword = config.adminPassword;

    // Check if admin already exists
    const existingAdmin = await Admin.findOne({ email: adminEmail });
    if (existingAdmin) {
      console.log(`ℹ️ Admin account already exists: ${adminEmail}`);
      await mongoose.connection.close();
      process.exit(0);
    }

    const admin = new Admin({
      email: adminEmail,
      password: adminPassword
    });

    await admin.save();
    console.log('✅ Admin user created successfully:');
    console.log(`   Email: ${adminEmail}`);
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding admin:', error);
    process.exit(1);
  }
};

seedAdmin();
