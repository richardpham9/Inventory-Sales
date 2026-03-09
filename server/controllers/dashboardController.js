const { getDashboard } = require('../services/dashboardService');

const getDashboardStats = async (req, res, next) => {
  try {
    const data = await getDashboard();
    res.json(data);
  } catch (err) {
    next(err);
  }
};

module.exports = { getDashboardStats };
