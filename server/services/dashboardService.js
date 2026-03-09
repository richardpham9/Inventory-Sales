const path = require('path');
const { readJSON } = require('../utils/fileHelper');

const productsPath = path.join(__dirname, '..', 'data', 'products.json');
const transactionsPath = path.join(__dirname, '..', 'data', 'transactions.json');

const getDashboard = async () => {
  const products = await readJSON(productsPath, []);
  const transactions = await readJSON(transactionsPath, []);

  const totalProducts = products.length;
  const totalStock = products.reduce((sum, p) => sum + p.quantity, 0);
  const totalRevenue = transactions.reduce((sum, t) => sum + t.total, 0);

  const revenueMap = {};
  transactions.forEach((t) => {
    const date = t.createdAt.slice(0, 10);
    revenueMap[date] = (revenueMap[date] || 0) + t.total;
  });

  const revenueByDate = Object.keys(revenueMap)
    .sort()
    .map((date) => ({ date, revenue: revenueMap[date] }));

  const productMap = {};
  transactions.forEach((t) => {
    t.items.forEach((it) => {
      productMap[it.productId] = productMap[it.productId] || {
        productId: it.productId,
        name: it.name,
        quantity: 0
      };
      productMap[it.productId].quantity += it.quantity;
    });
  });

  const topProducts = Object.values(productMap)
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 5);

  return {
    totalProducts,
    totalStock,
    totalRevenue,
    revenueByDate,
    topProducts
  };
};

module.exports = { getDashboard };
