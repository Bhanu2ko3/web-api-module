const express = require('express');
const router = express.Router();
const Province = require('../models/Province');
const jwtAuth = require('../middlewares/jwtAuth');
const authorize = require('../middlewares/authorize');

router.get('/', jwtAuth, authorize(['ADMIN', 'DISPATCHER']), async (req, res) => {
  try {
    const provinces = await Province.find({});
    res.json(provinces);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:provinceId', jwtAuth, authorize(['ADMIN', 'DISPATCHER']), async (req, res) => {
  try {
    const province = await Province.findOne({ id: parseInt(req.params.provinceId) });
    if (province) {
      res.json(province);
    } else {
      res.status(404).json({ error: 'Province not found' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
