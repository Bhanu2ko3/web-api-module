const fs = require('fs');

const seedData = JSON.parse(fs.readFileSync('./seed.json', 'utf8'));

const deviceKeys = {};
seedData.vehicles.forEach(vehicle => {
  const key = `v-${String(vehicle.id).padStart(2, '0')}`;
  deviceKeys[key] = `key_v${String(vehicle.id).padStart(2, '0')}`;
});

module.exports = {
  seedData,
  deviceKeys
};
