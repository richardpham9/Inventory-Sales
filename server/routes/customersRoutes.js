const express = require('express');
const {
  getCustomers,
  addCustomer,
  editCustomer,
  removeCustomer
} = require('../controllers/customersController');

const router = express.Router();

router.get('/', getCustomers);
router.post('/', addCustomer);
router.put('/:id', editCustomer);
router.delete('/:id', removeCustomer);

module.exports = router;
