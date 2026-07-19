const mongoose = require('mongoose');

const VehicleSchema = new mongoose.Schema({
  id: { type: Number, required: true, unique: true },
  register_number: { type: String, required: true },
  device_id: { type: String, required: true },
  station_id: { type: Number, required: true }
});

module.exports = mongoose.model('Vehicle', VehicleSchema);
