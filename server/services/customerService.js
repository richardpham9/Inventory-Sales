const path = require('path');
const { readJSON, writeJSON } = require('../utils/fileHelper');
const { v4: uuidv4 } = require('uuid');

const dataPath = path.join(__dirname, '..', 'data', 'customers.json');

const listCustomers = async ({ q, page = 1, limit = 10 }) => {
  const customers = await readJSON(dataPath, []);
  let filtered = customers;

  if (q) {
    const keyword = q.toLowerCase();
    filtered = customers.filter(
      (c) =>
        c.name.toLowerCase().includes(keyword) ||
        c.phone.toLowerCase().includes(keyword) ||
        c.address.toLowerCase().includes(keyword)
    );
  }

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const start = (page - 1) * limit;
  const items = filtered.slice(start, start + limit);

  return { items, total, page, limit, totalPages };
};

const createCustomer = async ({ name, phone, address }) => {
  const customers = await readJSON(dataPath, []);
  const now = new Date().toISOString();
  const customer = {
    id: uuidv4(),
    name: name.trim(),
    phone: phone.trim(),
    address: address.trim(),
    createdAt: now,
    updatedAt: now
  };
  customers.unshift(customer);
  await writeJSON(dataPath, customers);
  return customer;
};

const updateCustomer = async (id, payload) => {
  const customers = await readJSON(dataPath, []);
  const idx = customers.findIndex((c) => c.id === id);
  if (idx === -1) return null;

  const updated = {
    ...customers[idx],
    ...payload,
    name: typeof payload.name === 'string' ? payload.name.trim() : customers[idx].name,
    phone: typeof payload.phone === 'string' ? payload.phone.trim() : customers[idx].phone,
    address: typeof payload.address === 'string' ? payload.address.trim() : customers[idx].address,
    updatedAt: new Date().toISOString()
  };
  customers[idx] = updated;
  await writeJSON(dataPath, customers);
  return updated;
};

const deleteCustomer = async (id) => {
  const customers = await readJSON(dataPath, []);
  const idx = customers.findIndex((c) => c.id === id);
  if (idx === -1) return null;
  const removed = customers.splice(idx, 1)[0];
  await writeJSON(dataPath, customers);
  return removed;
};

const getCustomerById = async (id) => {
  const customers = await readJSON(dataPath, []);
  return customers.find((c) => c.id === id);
};

module.exports = {
  listCustomers,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  getCustomerById
};
