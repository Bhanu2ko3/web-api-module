require('dotenv').config();
const mongoose = require('mongoose');
const fs = require('fs');

// 1. Connection URI
const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error("Error: MONGODB_URI is not defined in .env file!");
  process.exit(1);
}

// 2. Define schemas and models
const ProvinceSchema = new mongoose.Schema({
  id: Number,
  name: String
});

const DistrictSchema = new mongoose.Schema({
  id: Number,
  name: String,
  province_id: Number
});

const StationSchema = new mongoose.Schema({
  id: Number,
  name: String,
  district_id: Number
});

const VehicleSchema = new mongoose.Schema({
  id: Number,
  register_number: String,
  device_id: String,
  station_id: Number
});

const PingSchema = new mongoose.Schema({
  id: Number,
  vehicle_id: Number,
  latitude: Number,
  longitude: Number,
  timestamp: String
});

const Province = mongoose.model('Province', ProvinceSchema);
const District = mongoose.model('District', DistrictSchema);
const Station = mongoose.model('Station', StationSchema);
const Vehicle = mongoose.model('Vehicle', VehicleSchema);
const Ping = mongoose.model('Ping', PingSchema);

async function seedDatabase() {
  try {
    console.log("Connecting to MongoDB Atlas...");
    await mongoose.connect(uri);
    console.log("MongoDB connected successfully!");

    // Read seed.json
    console.log("Reading seed.json...");
    const rawData = fs.readFileSync('./seed.json', 'utf8');
    const data = JSON.parse(rawData);

    // Clean existing collections
    console.log("Clearing existing collections...");
    await Province.deleteMany({});
    await District.deleteMany({});
    await Station.deleteMany({});
    await Vehicle.deleteMany({});
    await Ping.deleteMany({});

    // Insert data
    console.log("Inserting provinces...");
    await Province.insertMany(data.provinces);

    console.log("Inserting districts...");
    await District.insertMany(data.districts);

    console.log("Inserting stations...");
    await Station.insertMany(data.stations);

    console.log("Inserting vehicles...");
    await Vehicle.insertMany(data.vehicles);
    console.log(`${data.vehicles.length} vehicles inserted.`);

    // Batch-wise pings upload
    console.log("Inserting pings (batch-wise)...");
    const pingBatchSize = 5000;
    for (let i = 0; i < data.pings.length; i += pingBatchSize) {
      const batch = data.pings.slice(i, i + pingBatchSize);
      await Ping.insertMany(batch);
      console.log(`${i + batch.length}/${data.pings.length} pings inserted.`);
    }

    console.log("Seeding completed successfully!");

  } catch (error) {
    console.error("Seeding error:", error);
  } finally {
    await mongoose.disconnect();
    console.log("Database connection closed.");
  }
}

seedDatabase();
