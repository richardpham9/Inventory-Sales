const path = require('path');
const { readJSON, writeJSON } = require('../utils/fileHelper');
const { v4: uuidv4 } = require('uuid');

const dataPath = path.join(__dirname, '..', 'data', 'products.json');

const listProducts = async ({ q, page = 1, limit = 10 }) => {
  const products = await readJSON(dataPath, []);
  let filtered = products;

  if (q) {
    const keyword = q.toLowerCase();
    filtered = products.filter(
      (p) => p.name.toLowerCase().includes(keyword)
    );
  }

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const start = (page - 1) * limit;
  const items = filtered.slice(start, start + limit);

  return { items, total, page, limit, totalPages };
};

const createProduct = async ({ name, price, quantity }) => {
  const products = await readJSON(dataPath, []);
  const now = new Date().toISOString();
  const product = {
    id: uuidv4(),
    name: name.trim(),
    price,
    quantity,
    createdAt: now,
    updatedAt: now
  };
  products.unshift(product);
  await writeJSON(dataPath, products);
  return product;
};

const updateProduct = async (id, payload) => {
  const products = await readJSON(dataPath, []);
  const idx = products.findIndex((p) => p.id === id);
  if (idx === -1) return null;

  const updated = {
    ...products[idx],
    ...payload,
    updatedAt: new Date().toISOString()
  };
  products[idx] = updated;
  await writeJSON(dataPath, products);
  return updated;
};

const deleteProduct = async (id) => {
  const products = await readJSON(dataPath, []);
  const idx = products.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  const removed = products.splice(idx, 1)[0];
  await writeJSON(dataPath, products);
  return removed;
};

const getProductById = async (id) => {
  const products = await readJSON(dataPath, []);
  return products.find((p) => p.id === id);
};

const saveProducts = async (products) => {
  await writeJSON(dataPath, products);
};

module.exports = {
  listProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  getProductById,
  saveProducts
};
