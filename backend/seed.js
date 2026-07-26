// Run with: node seed.js
// Creates a default admin account and a few starter categories.
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Category = require('./models/Category');

const run = async () => {
  await connectDB();

  const adminEmail = 'abhishek87@gmail.com';
  let admin = await User.findOne({ email: adminEmail });
  if (!admin) {
    admin = await User.create({
      name: 'Admin',
      email: adminEmail,
      password: 'Abhi@123',
      role: 'admin'
    });
    console.log('Admin user created -> email: abhishek21@gmail.com | password: Abhi@123');
  } else {
    console.log('Admin user already exists');
  }

  const defaultCategories = ['Technology', 'Lifestyle', 'Travel', 'Food', 'Business', 'Health'];
  for (const name of defaultCategories) {
    const exists = await Category.findOne({ name });
    if (!exists) {
      await Category.create({ name });
      console.log(`Category created: ${name}`);
    }
  }

  console.log('Seeding complete');
  await mongoose.connection.close();
  process.exit(0);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
