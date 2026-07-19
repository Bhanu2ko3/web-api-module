const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Vehicle = require('./models/Vehicle');
const User = require('./models/User');

const deviceKeys = {};

async function seedAdmin() {
  const username = process.env.DEFAULT_ADMIN_USERNAME || 'admin';
  const adminExists = await User.findOne({ username });
  
  if (!adminExists) {
    const password = process.env.DEFAULT_ADMIN_PASSWORD || 'adminPass123';
    const hashedPassword = await bcrypt.hash(password, 10);

    const admin = new User({
      username,
      password: hashedPassword,
      role: 'ADMIN'
    });

    await admin.save();
    console.log("Default ADMIN user seeded successfully.");
  }
}

async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("MONGODB_URI is not defined in the environment!");
    process.exit(1);
  }

  await mongoose.connect(uri);
  console.log("MongoDB connected successfully.");

  await seedAdmin();

  const vehicles = await Vehicle.find({});
  vehicles.forEach(vehicle => {
    const key = `v-${String(vehicle.id).padStart(2, '0')}`;
    deviceKeys[key] = `key_v${String(vehicle.id).padStart(2, '0')}`;
  });
}

module.exports = {
  connectDB,
  deviceKeys
};
