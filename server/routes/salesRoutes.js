const express = require('express');
const { sellProducts } = require('../controllers/salesController');

const router = express.Router();

router.post('/', sellProducts);

module.exports = router;
