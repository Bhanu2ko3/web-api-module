const express = require('express');
const router = express.Router();
const { seedData } = require('../db');

router.get('/', (req, res) => {
  res.json(seedData.districts);
});

router.get('/:districtId', (req, res) => {
  const district = seedData.districts.find(d => d.id === parseInt(req.params.districtId));
  if (district) {
    res.json(district);
  } else {
    res.status(404).json({ error: 'District not found' });
  }
});

module.exports = router;
