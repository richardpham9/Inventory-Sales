const { validateSellInput } = require('../utils/validator');
const { saveProducts } = require('../services/productService');
const { getCustomerById } = require('../services/customerService');
const { saveDiscounts } = require('../services/discountService');
const { getStaffById } = require('../services/staffService');
const { createTransaction } = require('../services/transactionService');
const path = require('path');
const { readJSON } = require('../utils/fileHelper');

const productsPath = path.join(__dirname, '..', 'data', 'products.json');
const discountsPath = path.join(__dirname, '..', 'data', 'discounts.json');

const sellProducts = async (req, res, next) => {
  try {
    const { valid, errors, items } = validateSellInput(req.body);
    if (!valid) return res.status(400).json({ message: 'Invalid data', errors });

    const products = await readJSON(productsPath, []);
    const discounts = await readJSON(discountsPath, []);
    const customer = await getCustomerById(req.body.customerId);
    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }
    const staff = await getStaffById(req.body.staffId);
    if (!staff) {
      return res.status(404).json({ message: 'Staff not found' });
    }
    const note = typeof req.body.note === 'string' ? req.body.note.trim() : '';

    for (const it of items) {
      const isAddon = !!it.isAddon;
      const sourceList = isAddon ? discounts : products;
      const label = isAddon ? 'Discount product' : 'Product';
      const product = sourceList.find((p) => p.id === it.productId);
      if (!product) {
        return res.status(404).json({ message: `${label} not found: ${it.productId}` });
      }
      const unitPrice = typeof it.unitPrice === 'number' ? it.unitPrice : product.price;
      if (unitPrice > product.price) {
        return res.status(400).json({ message: `Invalid unitPrice for ${product.name}` });
      }
      if (product.quantity < it.quantity) {
        return res.status(400).json({
          message: `Not enough stock for ${product.name}`,
          available: product.quantity
        });
      }
    }

    items.forEach((it) => {
      const isAddon = !!it.isAddon;
      const sourceList = isAddon ? discounts : products;
      const product = sourceList.find((p) => p.id === it.productId);
      product.quantity -= it.quantity;
      product.updatedAt = new Date().toISOString();
    });

    await saveProducts(products);
    await saveDiscounts(discounts);
    const tx = await createTransaction(items, products, discounts, customer, staff, note);

    res.status(201).json(tx);
  } catch (err) {
    next(err);
  }
};

module.exports = { sellProducts };
