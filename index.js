const express = require('express');
const fs = require('fs');
const app = express();
const port = process.env.PORT || 3001;

const seedData = JSON.parse(fs.readFileSync('./seed.json', 'utf8'));

app.get('/', (req, res) => {
  res.json({ status: 'ok', session: 'NB6007CEM s2' });
});

app.get('/provinces', (req, res) => {
  res.json(seedData.provinces);
});

app.get('/provinces/:provinceId', (req, res) => {
  const province = seedData.provinces.find(p => p.id === parseInt(req.params.provinceId));
  if (province) {
    res.json(province);
  } else {
    res.status(404).json({ error: 'Province not found' });
  }
});

app.get('/districts', (req, res) => {
  res.json(seedData.districts);
});

app.get('/districts/:districtId', (req, res) => {
  const district = seedData.districts.find(d => d.id === parseInt(req.params.districtId));
  if (district) {
    res.json(district);
  } else {
    res.status(404).json({ error: 'District not found' });
  }
});

app.get('/stations', (req, res) => {
  res.json(seedData.stations);
});

app.get('/stations/:stationId', (req, res) => {
  const station = seedData.stations.find(s => s.id === parseInt(req.params.stationId));
  if (station) {
    res.json(station);
  } else {
    res.status(404).json({ error: 'Station not found' });
  }
});

app.get('/vehicles', (req, res) => {
  res.json(seedData.vehicles);
});

app.get('/vehicles/:vehicleId', (req, res) => {
  const vehicle = seedData.vehicles.find(v => v.id === parseInt(req.params.vehicleId));
  if (vehicle) {
    res.json(vehicle);
  } else {
    res.status(404).json({ error: 'Vehicle not found' });
  }
});

app.get('/vehicles/:vehicleId/pings', (req, res) => {
  const vehicleId = parseInt(req.params.vehicleId);
  const pings = seedData.pings.filter(p => p.vehicle_id === vehicleId);
  res.json(pings);
});

app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
