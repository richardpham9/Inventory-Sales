const {
  listCustomers,
  createCustomer,
  updateCustomer,
  deleteCustomer
} = require('../services/customerService');
const { validateCustomerInput } = require('../utils/validator');

const getCustomers = async (req, res, next) => {
  try {
    const { q, page = 1, limit = 10 } = req.query;
    const data = await listCustomers({
      q,
      page: Number(page),
      limit: Number(limit)
    });
    res.json(data);
  } catch (err) {
    next(err);
  }
};

const addCustomer = async (req, res, next) => {
  try {
    const { valid, errors } = validateCustomerInput(req.body);
    if (!valid) return res.status(400).json({ message: 'Invalid data', errors });

    const customer = await createCustomer(req.body);
    res.status(201).json(customer);
  } catch (err) {
    next(err);
  }
};

const editCustomer = async (req, res, next) => {
  try {
    const { valid, errors } = validateCustomerInput(req.body, true);
    if (!valid) return res.status(400).json({ message: 'Invalid data', errors });

    const updated = await updateCustomer(req.params.id, req.body);
    if (!updated) return res.status(404).json({ message: 'Customer not found' });

    res.json(updated);
  } catch (err) {
    next(err);
  }
};

const removeCustomer = async (req, res, next) => {
  try {
    const removed = await deleteCustomer(req.params.id);
    if (!removed) return res.status(404).json({ message: 'Customer not found' });

    res.json({ message: 'Deleted', data: removed });
  } catch (err) {
    next(err);
  }
};

module.exports = { getCustomers, addCustomer, editCustomer, removeCustomer };
