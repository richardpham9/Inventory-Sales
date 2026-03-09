const path = require('path');
const { readJSON, writeJSON } = require('../utils/fileHelper');
const { v4: uuidv4 } = require('uuid');

const transactionsPath = path.join(__dirname, '..', 'data', 'transactions.json');

const listTransactions = async ({ dateFrom, dateTo, productId }) => {
  let transactions = await readJSON(transactionsPath, []);

  if (dateFrom) {
    const from = new Date(dateFrom);
    transactions = transactions.filter((t) => new Date(t.createdAt) >= from);
  }
  if (dateTo) {
    const to = new Date(dateTo);
    transactions = transactions.filter((t) => new Date(t.createdAt) <= to);
  }
  if (productId) {
    transactions = transactions.filter((t) =>
      t.items.some((it) => it.productId === productId)
    );
  }

  const totalRevenue = transactions.reduce((sum, t) => sum + t.total, 0);
  return { items: transactions, totalRevenue };
};

const deleteTransaction = async (id) => {
  const transactions = await readJSON(transactionsPath, []);
  const idx = transactions.findIndex((t) => t.id === id);
  if (idx === -1) return null;
  const removed = transactions.splice(idx, 1)[0];
  await writeJSON(transactionsPath, transactions);
  return removed;
};

const clearTransactions = async () => {
  const transactions = await readJSON(transactionsPath, []);
  const count = transactions.length;
  await writeJSON(transactionsPath, []);
  return { count };
};

const createTransaction = async (items, products, discounts = [], customer, staff, note = '') => {
  const now = new Date().toISOString();
  const txItems = items.map((it) => {
    const isAddon = !!it.isAddon;
    const sourceList = isAddon ? discounts : products;
    const product = sourceList.find((p) => p.id === it.productId);
    const unitPrice = typeof it.unitPrice === 'number' ? it.unitPrice : product.price;
    return {
      productId: product.id,
      name: product.name,
      price: unitPrice,
      unitPrice,
      isAddon,
      source: isAddon ? 'discount' : 'product',
      discountPercent: typeof it.discountPercent === 'number' ? it.discountPercent : undefined,
      quantity: it.quantity,
      lineTotal: unitPrice * it.quantity
    };
  });

  const total = txItems.reduce((sum, i) => sum + i.lineTotal, 0);

  const tx = {
    id: uuidv4(),
    customerId: customer.id,
    customerName: customer.name,
    customerPhone: customer.phone,
    customerAddress: customer.address,
    staffId: staff?.id,
    staffName: staff?.name,
    staffPhone: staff?.phone,
    note: note || '',
    items: txItems,
    total,
    createdAt: now
  };

  const transactions = await readJSON(transactionsPath, []);
  transactions.unshift(tx);
  await writeJSON(transactionsPath, transactions);

  return tx;
};

module.exports = { listTransactions, createTransaction, deleteTransaction, clearTransactions };
