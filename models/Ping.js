const mongoose = require('mongoose');

const PingSchema = new mongoose.Schema({
  id: { type: Number, required: true, unique: true },
  vehicle_id: { type: Number, required: true },
  latitude: { type: Number, required: true },
  longitude: { type: Number, required: true },
  speed: { type: Number },
  timestamp: { type: String, required: true }
});

module.exports = mongoose.model('Ping', PingSchema);
