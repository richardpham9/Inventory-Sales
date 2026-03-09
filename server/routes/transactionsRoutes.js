const express = require('express');
const {
  getTransactions,
  removeTransaction,
  clearAllTransactions
} = require('../controllers/transactionsController');

const router = express.Router();

router.get('/', getTransactions);
router.delete('/', clearAllTransactions);
router.delete('/:id', removeTransaction);

module.exports = router;
