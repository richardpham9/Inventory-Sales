const express = require('express');
const {
  getDiscounts,
  addDiscount,
  editDiscount,
  removeDiscount
} = require('../controllers/discountsController');

const router = express.Router();

router.get('/', getDiscounts);
router.post('/', addDiscount);
router.put('/:id', editDiscount);
router.delete('/:id', removeDiscount);

module.exports = router;
