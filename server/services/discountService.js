const path = require('path');
const { readJSON, writeJSON } = require('../utils/fileHelper');
const { v4: uuidv4 } = require('uuid');

const dataPath = path.join(__dirname, '..', 'data', 'discounts.json');

const listDiscounts = async ({ q, page = 1, limit = 10 }) => {
  const discounts = await readJSON(dataPath, []);
  let filtered = discounts;

  if (q) {
    const keyword = q.toLowerCase();
    filtered = discounts.filter(
      (d) =>
        d.name.toLowerCase().includes(keyword)
    );
  }

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const start = (page - 1) * limit;
  const items = filtered.slice(start, start + limit);

  return { items, total, page, limit, totalPages };
};

const createDiscount = async ({ name, price, quantity }) => {
  const discounts = await readJSON(dataPath, []);
  const now = new Date().toISOString();
  const discount = {
    id: uuidv4(),
    name: name.trim(),
    price,
    quantity,
    createdAt: now,
    updatedAt: now
  };
  discounts.unshift(discount);
  await writeJSON(dataPath, discounts);
  return discount;
};

const updateDiscount = async (id, payload) => {
  const discounts = await readJSON(dataPath, []);
  const idx = discounts.findIndex((d) => d.id === id);
  if (idx === -1) return null;

  const updated = {
    ...discounts[idx],
    ...payload,
    updatedAt: new Date().toISOString()
  };
  discounts[idx] = updated;
  await writeJSON(dataPath, discounts);
  return updated;
};

const deleteDiscount = async (id) => {
  const discounts = await readJSON(dataPath, []);
  const idx = discounts.findIndex((d) => d.id === id);
  if (idx === -1) return null;
  const removed = discounts.splice(idx, 1)[0];
  await writeJSON(dataPath, discounts);
  return removed;
};

const getDiscountById = async (id) => {
  const discounts = await readJSON(dataPath, []);
  return discounts.find((d) => d.id === id);
};

const saveDiscounts = async (discounts) => {
  await writeJSON(dataPath, discounts);
};

module.exports = {
  listDiscounts,
  createDiscount,
  updateDiscount,
  deleteDiscount,
  getDiscountById,
  saveDiscounts
};
