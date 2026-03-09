const {
  listTransactions,
  deleteTransaction,
  clearTransactions
} = require('../services/transactionService');

const getTransactions = async (req, res, next) => {
  try {
    const { dateFrom, dateTo, productId } = req.query;
    const data = await listTransactions({ dateFrom, dateTo, productId });
    res.json(data);
  } catch (err) {
    next(err);
  }
};

const removeTransaction = async (req, res, next) => {
  try {
    const removed = await deleteTransaction(req.params.id);
    if (!removed) return res.status(404).json({ message: 'Transaction not found' });
    res.json({ message: 'Deleted', data: removed });
  } catch (err) {
    next(err);
  }
};

const clearAllTransactions = async (req, res, next) => {
  try {
    const result = await clearTransactions();
    res.json({ message: 'Cleared', count: result.count });
  } catch (err) {
    next(err);
  }
};

module.exports = { getTransactions, removeTransaction, clearAllTransactions };
