const mongoose = require('mongoose');
const Vehicle = require('./models/Vehicle');

const deviceKeys = {};

async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("MONGODB_URI is not defined in the environment!");
    process.exit(1);
  }

  await mongoose.connect(uri);
  console.log("MongoDB connected successfully.");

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
