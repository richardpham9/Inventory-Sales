const {
  listProducts,
  createProduct,
  updateProduct,
  deleteProduct
} = require('../services/productService');
const { validateProductInput } = require('../utils/validator');

const getProducts = async (req, res, next) => {
  try {
    const { q, page = 1, limit = 10 } = req.query;
    const data = await listProducts({
      q,
      page: Number(page),
      limit: Number(limit)
    });
    res.json(data);
  } catch (err) {
    next(err);
  }
};

const addProduct = async (req, res, next) => {
  try {
    const { valid, errors } = validateProductInput(req.body);
    if (!valid) return res.status(400).json({ message: 'Invalid data', errors });

    const product = await createProduct(req.body);
    res.status(201).json(product);
  } catch (err) {
    next(err);
  }
};

const editProduct = async (req, res, next) => {
  try {
    const { valid, errors } = validateProductInput(req.body, true);
    if (!valid) return res.status(400).json({ message: 'Invalid data', errors });

    const updated = await updateProduct(req.params.id, req.body);
    if (!updated) return res.status(404).json({ message: 'Product not found' });

    res.json(updated);
  } catch (err) {
    next(err);
  }
};

const removeProduct = async (req, res, next) => {
  try {
    const removed = await deleteProduct(req.params.id);
    if (!removed) return res.status(404).json({ message: 'Product not found' });

    res.json({ message: 'Deleted', data: removed });
  } catch (err) {
    next(err);
  }
};

module.exports = { getProducts, addProduct, editProduct, removeProduct };
