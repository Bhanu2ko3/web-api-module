const express = require('express');
const router = express.Router();
const { seedData, deviceKeys } = require('../db');

router.get('/', (req, res) => {
  res.json(seedData.vehicles);
});

router.get('/:vehicleId', (req, res) => {
  const vehicle = seedData.vehicles.find(v => v.id === parseInt(req.params.vehicleId));
  if (vehicle) {
    res.json(vehicle);
  } else {
    res.status(404).json({ error: 'Vehicle not found' });
  }
});

router.get('/:vehicleId/pings', (req, res) => {
  const vehicleId = parseInt(req.params.vehicleId);
  const pings = seedData.pings.filter(p => p.vehicle_id === vehicleId);
  res.json(pings);
});

router.post('/:vehicleId/pings', (req, res) => {
  const { vehicleId } = req.params;

  // Retrieve API key from Authorization header or custom X-API-Key header
  let apiKey = req.get('X-API-Key');
  const authHeader = req.get('Authorization');
  if (authHeader) {
    const match = authHeader.match(/^x-api-key\s*:\s*(\S+)/i) || authHeader.match(/^x-api-key\s+(\S+)/i);
    if (match) {
      apiKey = match[1];
    }
  }

  // Return 401 if API key is absent
  if (!apiKey) {
    return res.status(401).json({ error: 'Unauthorized: API Key missing' });
  }

  // Parse numeric vehicle ID to check if it's in the vehicles array
  const idMatch = vehicleId.match(/^v-(\d+)$/);
  if (!idMatch) {
    return res.status(404).json({ error: 'Vehicle not found' });
  }
  const numericId = parseInt(idMatch[1], 10);

  const vehicleExists = seedData.vehicles.some(v => v.id === numericId);
  if (!vehicleExists) {
    return res.status(404).json({ error: 'Vehicle not found' });
  }

  // Return 403 if key does not match deviceKeys[vehicleId].
  const expectedKey = deviceKeys[vehicleId];
  if (apiKey !== expectedKey) {
    return res.status(403).json({ error: 'Forbidden: API Key mismatch' });
  }

  // Return 400 if body missing latitude, longitude, or speed.
  const { latitude, longitude, speed } = req.body;
  if (latitude === undefined || longitude === undefined || speed === undefined) {
    return res.status(400).json({ error: 'Bad Request: Missing latitude, longitude, or speed' });
  }

  // Server sets timestamp: new Date().toISOString().
  const now = new Date();
  const timestamp = now.toISOString();

  // Push ping to pings array.
  const nextPingId = seedData.pings.length > 0 ? seedData.pings[seedData.pings.length - 1].id + 1 : 1;
  const newPing = {
    id: nextPingId,
    vehicle_id: numericId,
    latitude,
    longitude,
    speed,
    timestamp
  };
  seedData.pings.push(newPing);

  // Return 201 with Location /vehicles/:vehicleId/pings/:pingId, ETag (quoted ping_id), and Last-Modified header.
  res.set('Location', `/vehicles/${vehicleId}/pings/${newPing.id}`);
  res.set('ETag', `"${newPing.id}"`);
  res.set('Last-Modified', now.toUTCString());

  return res.status(201).json(newPing);
});

router.get('/:vehicleId/pings/:pingId', (req, res) => {
  const { vehicleId, pingId } = req.params;

  const idMatch = vehicleId.match(/^v-(\d+)$/);
  if (!idMatch) {
    return res.status(404).json({ error: 'Vehicle not found' });
  }
  const numericId = parseInt(idMatch[1], 10);
  const numericPingId = parseInt(pingId, 10);

  const vehicleExists = seedData.vehicles.some(v => v.id === numericId);
  if (!vehicleExists) {
    return res.status(404).json({ error: 'Vehicle not found' });
  }

  const ping = seedData.pings.find(p => p.id === numericPingId && p.vehicle_id === numericId);
  if (!ping) {
    return res.status(404).json({ error: 'Ping not found' });
  }

  return res.status(200).json(ping);
});

module.exports = router;
