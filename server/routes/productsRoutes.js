const express = require('express');
const {
  getProducts,
  addProduct,
  editProduct,
  removeProduct
} = require('../controllers/productsController');

const router = express.Router();

router.get('/', getProducts);
router.post('/', addProduct);
router.put('/:id', editProduct);
router.delete('/:id', removeProduct);

module.exports = router;
