const express = require('express');
const router = express.Router();
const District = require('../models/District');
const jwtAuth = require('../middlewares/jwtAuth');

router.get('/', jwtAuth, async (req, res) => {
  try {
    const districts = await District.find({});
    res.json(districts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:districtId', jwtAuth, async (req, res) => {
  try {
    const district = await District.findOne({ id: parseInt(req.params.districtId) });
    if (district) {
      res.json(district);
    } else {
      res.status(404).json({ error: 'District not found' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
