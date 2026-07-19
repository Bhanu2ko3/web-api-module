const express = require('express');
const router = express.Router();
const Station = require('../models/Station');
const jwtAuth = require('../middlewares/jwtAuth');
const authorize = require('../middlewares/authorize');

router.get('/', jwtAuth, authorize(['ADMIN']), async (req, res) => {
  try {
    const stations = await Station.find({});
    res.json(stations);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:stationId', jwtAuth, authorize(['ADMIN']), async (req, res) => {
  try {
    const station = await Station.findOne({ id: parseInt(req.params.stationId) });
    if (station) {
      res.json(station);
    } else {
      res.status(404).json({ error: 'Station not found' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
