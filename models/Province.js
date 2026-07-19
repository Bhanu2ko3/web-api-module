const mongoose = require('mongoose');

const ProvinceSchema = new mongoose.Schema({
  id: { type: Number, required: true, unique: true },
  name: { type: String, required: true }
});

module.exports = mongoose.model('Province', ProvinceSchema);
