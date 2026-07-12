const express = require('express');
const router = express.Router();
const { seedData } = require('../db');

router.get('/', (req, res) => {
  res.json(seedData.provinces);
});

router.get('/:provinceId', (req, res) => {
  const province = seedData.provinces.find(p => p.id === parseInt(req.params.provinceId));
  if (province) {
    res.json(province);
  } else {
    res.status(404).json({ error: 'Province not found' });
  }
});

module.exports = router;
