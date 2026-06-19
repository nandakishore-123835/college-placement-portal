/**
 * One-time script to create an admin user.
 * Run: node seed-admin.js
 * Then login with admin@placement.edu / admin123
 */
import 'dotenv/config';
import { sequelize, User } from './models/index.js';

async function seed() {
  try {
    await sequelize.authenticate();
    const existing = await User.findOne({ where: { email: 'admin@placement.edu' } });
    if (existing) {
      console.log('Admin user already exists.');
      process.exit(0);
      return;
    }
    await User.create({
      email: 'admin@placement.edu',
      password: 'admin123',
      role: 'admin',
      isVerified: true,
    });
    console.log('Admin user created: admin@placement.edu / admin123');
  } catch (err) {
    console.error(err);
    process.exit(1);
  } finally {
    await sequelize.close();
  }
}

seed();
