const {
  listDiscounts,
  createDiscount,
  updateDiscount,
  deleteDiscount
} = require('../services/discountService');
const { validateProductInput } = require('../utils/validator');

const getDiscounts = async (req, res, next) => {
  try {
    const { q, page = 1, limit = 10 } = req.query;
    const data = await listDiscounts({
      q,
      page: Number(page),
      limit: Number(limit)
    });
    res.json(data);
  } catch (err) {
    next(err);
  }
};

const addDiscount = async (req, res, next) => {
  try {
    const { valid, errors } = validateProductInput(req.body);
    if (!valid) return res.status(400).json({ message: 'Invalid data', errors });

    const discount = await createDiscount(req.body);
    res.status(201).json(discount);
  } catch (err) {
    next(err);
  }
};

const editDiscount = async (req, res, next) => {
  try {
    const { valid, errors } = validateProductInput(req.body, true);
    if (!valid) return res.status(400).json({ message: 'Invalid data', errors });

    const updated = await updateDiscount(req.params.id, req.body);
    if (!updated) return res.status(404).json({ message: 'Discount product not found' });

    res.json(updated);
  } catch (err) {
    next(err);
  }
};

const removeDiscount = async (req, res, next) => {
  try {
    const removed = await deleteDiscount(req.params.id);
    if (!removed) return res.status(404).json({ message: 'Discount product not found' });

    res.json({ message: 'Deleted', data: removed });
  } catch (err) {
    next(err);
  }
};

module.exports = { getDiscounts, addDiscount, editDiscount, removeDiscount };
