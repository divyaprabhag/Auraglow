const express = require('express');
const router = express.Router();
const { getCounts } = require('../controllers/adminController');

router.get('/counts', getCounts);

module.exports = router;
