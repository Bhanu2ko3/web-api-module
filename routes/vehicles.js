const express = require('express');
const router = express.Router();
const { deviceKeys } = require('../db');
const Vehicle = require('../models/Vehicle');
const Ping = require('../models/Ping');
const jwtAuth = require('../middlewares/jwtAuth');
const authorize = require('../middlewares/authorize');

router.get('/', jwtAuth, authorize(['ADMIN', 'DISPATCHER']), async (req, res) => {
  try {
    const vehicles = await Vehicle.find({});
    res.json(vehicles);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:vehicleId', jwtAuth, authorize(['ADMIN', 'DISPATCHER']), async (req, res) => {
  try {
    const idMatch = req.params.vehicleId.match(/^v-(\d+)$/);
    const numericId = idMatch ? parseInt(idMatch[1], 10) : parseInt(req.params.vehicleId, 10);
    
    if (isNaN(numericId)) {
      return res.status(404).json({ error: 'Vehicle not found' });
    }

    const vehicle = await Vehicle.findOne({ id: numericId });
    if (vehicle) {
      res.json(vehicle);
    } else {
      res.status(404).json({ error: 'Vehicle not found' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:vehicleId/pings', jwtAuth, authorize(['ADMIN', 'DISPATCHER']), async (req, res) => {
  try {
    const idMatch = req.params.vehicleId.match(/^v-(\d+)$/);
    const numericId = idMatch ? parseInt(idMatch[1], 10) : parseInt(req.params.vehicleId, 10);

    if (isNaN(numericId)) {
      return res.status(404).json({ error: 'Vehicle not found' });
    }

    const vehicle = await Vehicle.findOne({ id: numericId });
    if (!vehicle) {
      return res.status(404).json({ error: 'Vehicle not found' });
    }

    const pings = await Ping.find({ vehicle_id: numericId });
    res.json(pings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/:vehicleId/pings', async (req, res) => {
  try {
    const { vehicleId } = req.params;

    let apiKey = req.get('X-API-Key');
    const authHeader = req.get('Authorization');
    if (authHeader) {
      const match = authHeader.match(/^x-api-key\s*:\s*(\S+)/i) || authHeader.match(/^x-api-key\s+(\S+)/i);
      if (match) {
        apiKey = match[1];
      }
    }

    if (!apiKey) {
      return res.status(401).json({ error: 'Unauthorized: API Key missing' });
    }

    const idMatch = vehicleId.match(/^v-(\d+)$/);
    if (!idMatch) {
      return res.status(404).json({ error: 'Vehicle not found' });
    }
    const numericId = parseInt(idMatch[1], 10);

    const vehicle = await Vehicle.findOne({ id: numericId });
    if (!vehicle) {
      return res.status(404).json({ error: 'Vehicle not found' });
    }

    const expectedKey = deviceKeys[vehicleId];
    if (apiKey !== expectedKey) {
      return res.status(403).json({ error: 'Forbidden: API Key mismatch' });
    }

    const { latitude, longitude, speed } = req.body;
    if (latitude === undefined || longitude === undefined || speed === undefined) {
      return res.status(400).json({ error: 'Bad Request: Missing latitude, longitude, or speed' });
    }

    const now = new Date();
    const timestamp = now.toISOString();

    const lastPing = await Ping.findOne().sort({ id: -1 });
    const nextPingId = lastPing ? lastPing.id + 1 : 1;

    const newPing = new Ping({
      id: nextPingId,
      vehicle_id: numericId,
      latitude,
      longitude,
      speed,
      timestamp
    });

    await newPing.save();

    res.set('Location', `/vehicles/${vehicleId}/pings/${newPing.id}`);
    res.set('ETag', `"${newPing.id}"`);
    res.set('Last-Modified', now.toUTCString());

    return res.status(201).json(newPing);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.get('/:vehicleId/pings/:pingId', jwtAuth, authorize(['ADMIN']), async (req, res) => {
  try {
    const { vehicleId, pingId } = req.params;

    const idMatch = vehicleId.match(/^v-(\d+)$/);
    if (!idMatch) {
      return res.status(404).json({ error: 'Vehicle not found' });
    }
    const numericId = parseInt(idMatch[1], 10);
    const numericPingId = parseInt(pingId, 10);

    const vehicle = await Vehicle.findOne({ id: numericId });
    if (!vehicle) {
      return res.status(404).json({ error: 'Vehicle not found' });
    }

    const ping = await Ping.findOne({ id: numericPingId, vehicle_id: numericId });
    if (!ping) {
      return res.status(404).json({ error: 'Ping not found' });
    }

    return res.status(200).json(ping);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

module.exports = router;
