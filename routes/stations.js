const express = require('express');
const router = express.Router();
const { seedData } = require('../db');

router.get('/', (req, res) => {
  res.json(seedData.stations);
});

router.get('/:stationId', (req, res) => {
  const station = seedData.stations.find(s => s.id === parseInt(req.params.stationId));
  if (station) {
    res.json(station);
  } else {
    res.status(404).json({ error: 'Station not found' });
  }
});

module.exports = router;
